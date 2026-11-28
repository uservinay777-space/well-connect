import React, { useState } from 'react';
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Recommendation } from '@local-connect/types';

interface RecommendationCardProps {
  recommendation: Recommendation;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { title, category, description, address, metadata, coordinates, verificationStatus } =
    recommendation;

  const openInMaps = () => {
    const [lng, lat] = coordinates.coordinates;
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.cardContainer}>
      {/* Header Badges */}
      <View style={styles.cardHeader}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{category}</Text>
        </View>
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedBadgeText}>
            ✓ {verificationStatus === 'VERIFIED' ? 'AUTHENTIC' : 'COMMUNITY'}
          </Text>
        </View>
      </View>

      {/* Title & Description */}
      <Text style={styles.title}>{title}</Text>
      <Text
        style={styles.description}
        numberOfLines={isExpanded ? undefined : 3}
      >
        {description}
      </Text>

      {/* Non-Tourist Trap Shield Banner */}
      <View style={styles.shieldBanner}>
        <Text style={styles.shieldIcon}>🛡️</Text>
        <Text style={styles.shieldText}>
          Non-Tourist Trap: Fair local pricing & verified heritage
        </Text>
      </View>

      {/* Metadata Overview */}
      <View style={styles.metadataContainer}>
        {metadata?.pricing && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>💰 Pricing Tier:</Text>
            <Text style={styles.metaValue}>
              {metadata.pricing.range} (~₹
              {metadata.pricing.averagePerPerson || 300}/person)
            </Text>
          </View>
        )}

        {metadata?.openingHours && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>⏰ Timings:</Text>
            <Text style={styles.metaValue}>
              {metadata.openingHours.open} - {metadata.openingHours.close}
            </Text>
          </View>
        )}

        {metadata?.bestTimeToVisit && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>🌅 Best Time:</Text>
            <Text style={styles.metaValue}>{metadata.bestTimeToVisit}</Text>
          </View>
        )}

        {/* Authentic Insider Tips */}
        {metadata?.tips && metadata.tips.length > 0 && (
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>💡 Local Insider Tip:</Text>
            <Text style={styles.tipText}>{metadata.tips[0]}</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => setIsExpanded(!isExpanded)}
        >
          <Text style={styles.expandButtonText}>
            {isExpanded ? 'Show Less ▲' : 'Read More ▼'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.directionsButton} onPress={openInMaps}>
          <Text style={styles.directionsButtonText}>🗺️ Open in Maps</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BEE3F8',
  },
  categoryBadgeText: {
    color: '#2B6CB0',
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
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: '#4A5568',
    lineHeight: 19,
    marginBottom: 10,
  },
  shieldBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    marginBottom: 10,
  },
  shieldIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  shieldText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2D3748',
    flex: 1,
  },
  metadataContainer: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    gap: 4,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#718096',
    width: 95,
  },
  metaValue: {
    fontSize: 11,
    color: '#2D3748',
    fontWeight: '600',
    flex: 1,
  },
  tipBox: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  tipTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D69E2E',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 11,
    color: '#4A5568',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  expandButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  expandButtonText: {
    color: '#4A5568',
    fontSize: 12,
    fontWeight: '600',
  },
  directionsButton: {
    backgroundColor: '#3182CE',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  directionsButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

