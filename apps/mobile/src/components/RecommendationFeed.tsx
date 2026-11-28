import React, { useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Recommendation, RecommendationCategory } from '@local-connect/types';

interface RecommendationFeedProps {
  recommendations: Recommendation[];
  isLoading?: boolean;
}

const CATEGORIES: (RecommendationCategory | 'ALL')[] = [
  'ALL',
  'FOOD',
  'CRAFT',
  'HISTORY',
  'DISCOUNT',
  'NGO',
];

const CATEGORY_COLORS: Record<RecommendationCategory, { bg: string; text: string; border: string }> = {
  FOOD: { bg: '#FFFAF0', text: '#DD6B20', border: '#FEEBC8' },
  CRAFT: { bg: '#FAF5FF', text: '#805AD5', border: '#E9D8FD' },
  HISTORY: { bg: '#EBF8FF', text: '#2B6CB0', border: '#BEE3F8' },
  DISCOUNT: { bg: '#F0FFF4', text: '#276749', border: '#C6F6D5' },
  NGO: { bg: '#E6FFFA', text: '#285E61', border: '#B2F5EA' },
};

export const RecommendationFeed: React.FC<RecommendationFeedProps> = ({
  recommendations,
  isLoading,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    RecommendationCategory | 'ALL'
  >('ALL');
  const [activeModalRec, setActiveModalRec] = useState<Recommendation | null>(
    null
  );

  const filteredRecs =
    selectedCategory === 'ALL'
      ? recommendations
      : recommendations.filter((r) => r.category === selectedCategory);

  const handleOpenMaps = async (coordinates: [number, number]) => {
    const [lng, lat] = coordinates;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (err) {
      console.warn('[RecommendationFeed] Failed to open map:', err);
    }
  };

  if (!isLoading && recommendations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🗺️</Text>
        <Text style={styles.emptyTitle}>Outside Supported Authentic Zones</Text>
        <Text style={styles.emptySubtitle}>
          We haven't indexed verified non-tourist spots at these coordinates yet.
          Use the quick geofence simulator below to test North Goa or Manali!
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Category Filter Pills */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterPill, isSelected && styles.filterPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isSelected && styles.filterPillTextActive,
                  ]}
                >
                  {cat === 'ALL' ? '🌟 All Highlights' : cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Itemized Card Deck */}
      <View style={styles.deckContainer}>
        {filteredRecs.map((rec) => {
          const colors = CATEGORY_COLORS[rec.category] || {
            bg: '#EDF2F7',
            text: '#4A5568',
            border: '#E2E8F0',
          };

          return (
            <View key={rec.id} style={styles.card}>
              {/* Category & Authentic Status Badges */}
              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: colors.bg, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.categoryBadgeText, { color: colors.text }]}>
                    {rec.category}
                  </Text>
                </View>

                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedBadgeText}>
                    🛡️ Verified Authentic
                  </Text>
                </View>
              </View>

              {/* Title & Description */}
              <Text style={styles.cardTitle}>{rec.title}</Text>
              <Text style={styles.cardDescription} numberOfLines={3}>
                {rec.description}
              </Text>

              {/* Address / Location Line */}
              <View style={styles.addressRow}>
                <Text style={styles.addressIcon}>📍</Text>
                <Text style={styles.addressText} numberOfLines={1}>
                  {rec.address}
                </Text>
              </View>

              {/* Non-Tourist-Trap Notice */}
              <View style={styles.antiTrapBanner}>
                <Text style={styles.antiTrapText}>
                  ✨ Non-Tourist Trap: Fair direct pricing & cultural integrity
                </Text>
              </View>

              {/* Card Footer: Metadata Snapshot & Actions */}
              <View style={styles.footerRow}>
                {rec.metadata?.pricing ? (
                  <Text style={styles.pricingText}>
                    💰 {rec.metadata.pricing.range} (~₹
                    {rec.metadata.pricing.averagePerPerson || 300}/person)
                  </Text>
                ) : (
                  <View />
                )}

                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() => setActiveModalRec(rec)}
                >
                  <Text style={styles.detailsButtonText}>
                    Hours & Tips ➔
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      {/* Expanded Modal for Opening Hours & Cultural Tips */}
      <Modal
        visible={!!activeModalRec}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveModalRec(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            {activeModalRec && (
              <>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.modalBadge}>
                    <Text style={styles.modalBadgeText}>
                      {activeModalRec.category}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setActiveModalRec(null)}
                  >
                    <Text style={styles.modalCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalTitle}>{activeModalRec.title}</Text>
                <Text style={styles.modalAddress}>{activeModalRec.address}</Text>

                <ScrollView style={styles.modalScrollBody}>
                  <Text style={styles.modalDescription}>
                    {activeModalRec.description}
                  </Text>

                  {/* Anti-Tourist Trap Guarantee */}
                  <View style={styles.guaranteeBox}>
                    <Text style={styles.guaranteeTitle}>
                      🛡️ Anti-Tourist Trap Guarantee
                    </Text>
                    <Text style={styles.guaranteeDesc}>
                      Vetted by Local Connect regional scouts. Verified to have zero
                      unauthorized broker commissions, synthetic souvenirs, or inflated tourist markups.
                    </Text>
                  </View>

                  {/* Timings & Pricing Details */}
                  <View style={styles.infoSection}>
                    <Text style={styles.sectionHeading}>📅 Practical Details</Text>
                    {activeModalRec.metadata?.openingHours && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Operating Hours:</Text>
                        <Text style={styles.detailVal}>
                          {activeModalRec.metadata.openingHours.open} -{' '}
                          {activeModalRec.metadata.openingHours.close} (
                          {activeModalRec.metadata.openingHours.days.join(', ')})
                        </Text>
                      </View>
                    )}
                    {activeModalRec.metadata?.pricing && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Estimated Spend:</Text>
                        <Text style={styles.detailVal}>
                          {activeModalRec.metadata.pricing.range} (Approx ₹
                          {activeModalRec.metadata.pricing.averagePerPerson || 300}/person)
                        </Text>
                      </View>
                    )}
                    {activeModalRec.metadata?.bestTimeToVisit && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Best Time to Go:</Text>
                        <Text style={styles.detailVal}>
                          {activeModalRec.metadata.bestTimeToVisit}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Cultural Insider Tips */}
                  {activeModalRec.metadata?.tips &&
                    activeModalRec.metadata.tips.length > 0 && (
                      <View style={styles.infoSection}>
                        <Text style={styles.sectionHeading}>
                          💡 Cultural & Local Etiquette Tips
                        </Text>
                        {activeModalRec.metadata.tips.map((tip, idx) => (
                          <View key={idx} style={styles.tipRow}>
                            <Text style={styles.tipBullet}>•</Text>
                            <Text style={styles.tipContent}>{tip}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                  {/* Highlights */}
                  {activeModalRec.metadata?.authenticHighlights &&
                    activeModalRec.metadata.authenticHighlights.length > 0 && (
                      <View style={styles.infoSection}>
                        <Text style={styles.sectionHeading}>
                          🌟 Authentic Heritage Highlights
                        </Text>
                        {activeModalRec.metadata.authenticHighlights.map(
                          (highlight, idx) => (
                            <View key={idx} style={styles.tipRow}>
                              <Text style={styles.highlightBullet}>✓</Text>
                              <Text style={styles.tipContent}>{highlight}</Text>
                            </View>
                          )
                        )}
                      </View>
                    )}
                </ScrollView>

                {/* Direct Action Button */}
                <TouchableOpacity
                  style={styles.mapsActionButton}
                  onPress={() =>
                    handleOpenMaps(activeModalRec.coordinates.coordinates)
                  }
                >
                  <Text style={styles.mapsActionText}>
                    📍 Navigate via Google Maps
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  filterContainer: {
    marginBottom: 14,
  },
  filterScrollContent: {
    gap: 8,
  },
  filterPill: {
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4A5568',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  deckContainer: {
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  verifiedBadge: {
    backgroundColor: '#F0FFF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C6F6D5',
  },
  verifiedBadgeText: {
    color: '#22543D',
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 19,
    marginBottom: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  addressText: {
    fontSize: 12,
    color: '#718096',
    flex: 1,
  },
  antiTrapBanner: {
    backgroundColor: '#F7FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 10,
  },
  antiTrapText: {
    fontSize: 11,
    color: '#276749',
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F7FAFC',
  },
  pricingText: {
    fontSize: 12,
    color: '#4A5568',
    fontWeight: '600',
  },
  detailsButton: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BEE3F8',
  },
  detailsButtonText: {
    color: '#2B6CB0',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginVertical: 10,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalBadge: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modalBadgeText: {
    color: '#2B6CB0',
    fontSize: 11,
    fontWeight: '800',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4A5568',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 4,
  },
  modalAddress: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 14,
  },
  modalScrollBody: {
    marginBottom: 14,
  },
  modalDescription: {
    fontSize: 14,
    color: '#4A5568',
    lineHeight: 20,
    marginBottom: 14,
  },
  guaranteeBox: {
    backgroundColor: '#F0FFF4',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C6F6D5',
    marginBottom: 16,
  },
  guaranteeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#22543D',
    marginBottom: 4,
  },
  guaranteeDesc: {
    fontSize: 12,
    color: '#276749',
    lineHeight: 16,
  },
  infoSection: {
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2D3748',
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#718096',
    width: 120,
  },
  detailVal: {
    fontSize: 12,
    color: '#2D3748',
    flex: 1,
    fontWeight: '500',
  },
  tipRow: {
    flexDirection: 'row',
    marginBottom: 6,
    alignItems: 'flex-start',
  },
  tipBullet: {
    color: '#D69E2E',
    fontWeight: '800',
    fontSize: 14,
    marginRight: 6,
  },
  highlightBullet: {
    color: '#38A169',
    fontWeight: '800',
    fontSize: 14,
    marginRight: 6,
  },
  tipContent: {
    fontSize: 12,
    color: '#4A5568',
    lineHeight: 18,
    flex: 1,
  },
  mapsActionButton: {
    backgroundColor: '#2B6CB0',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  mapsActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

