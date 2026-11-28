import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { PreVisitMatchCard, TravelStyle } from '@local-connect/types';
import { VerificationBadge } from '../common/VerificationBadge';

interface PreVisitPlanningViewProps {
  regionName: string;
  matches: PreVisitMatchCard[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  selectedTravelStyle: TravelStyle | 'ALL';
  onSelectTravelStyle: (style: TravelStyle | 'ALL') => void;
  onConnect: (buddy: PreVisitMatchCard) => void;
  onRegisterPlan: (
    startMonth: string,
    endMonth: string,
    travelStyle: TravelStyle
  ) => Promise<void>;
  sentRequestUserIds: string[];
  isLoading: boolean;
}

const MONTH_OPTIONS = [
  { label: 'Nov 2026', value: '2026-11' },
  { label: 'Dec 2026', value: '2026-12' },
  { label: 'Jan 2027', value: '2027-01' },
  { label: 'Feb 2027', value: '2027-02' },
];

const STYLE_OPTIONS: { label: string; value: TravelStyle | 'ALL'; icon: string }[] = [
  { label: 'All Styles', value: 'ALL', icon: '✨' },
  { label: 'Backpacker', value: 'BACKPACKER', icon: '🎒' },
  { label: 'Workation', value: 'WORKATION', icon: '💼' },
  { label: 'Leisure', value: 'LEISURE', icon: '🏖️' },
  { label: 'Budget', value: 'BUDGET', icon: '💰' },
];

function formatMonthWindow(start: string, end: string): string {
  try {
    const s = new Date(start);
    const e = new Date(end);
    const sMonth = s.toLocaleString('default', { month: 'short' });
    const eMonth = e.toLocaleString('default', { month: 'short' });
    if (sMonth === eMonth && s.getFullYear() === e.getFullYear()) {
      return `${sMonth} ${s.getFullYear()}`;
    }
    return `${sMonth} - ${eMonth} ${e.getFullYear()}`;
  } catch {
    return 'Upcoming Season';
  }
}

function getStyleBadge(style: TravelStyle) {
  switch (style) {
    case 'BACKPACKER':
      return { icon: '🎒', text: 'Backpacker', color: '#B45309', bg: '#FEF3C7' };
    case 'WORKATION':
      return { icon: '💼', text: 'Workation', color: '#1E40AF', bg: '#DBEAFE' };
    case 'LEISURE':
      return { icon: '🏖️', text: 'Leisure', color: '#047857', bg: '#D1FAE5' };
    case 'BUDGET':
      return { icon: '💰', text: 'Budget', color: '#6D28D9', bg: '#EDE9FE' };
  }
}

export const PreVisitPlanningView: React.FC<PreVisitPlanningViewProps> = ({
  regionName,
  matches,
  selectedMonth,
  onSelectMonth,
  selectedTravelStyle,
  onSelectTravelStyle,
  onConnect,
  onRegisterPlan,
  sentRequestUserIds,
  isLoading,
}) => {
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planStyle, setPlanStyle] = useState<TravelStyle>('BACKPACKER');
  const [isSubmittingPlan, setIsSubmittingPlan] = useState(false);

  const handleSavePlan = async () => {
    setIsSubmittingPlan(true);
    try {
      const start = `${selectedMonth}-01T00:00:00.000Z`;
      const end = `${selectedMonth}-28T23:59:59.999Z`;
      await onRegisterPlan(start, end, planStyle);
      setIsPlanModalOpen(false);
    } finally {
      setIsSubmittingPlan(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Pre-Visit Planning Header */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTextGroup}>
          <Text style={styles.headerEyebrow}>PRE-VISIT MATCHING</Text>
          <Text style={styles.headerTitle}>Find Travel Buddies for {regionName}</Text>
          <Text style={styles.headerSubtitle}>
            Connect with verified domestic travelers planning trips in the same window.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.postPlanButton}
          onPress={() => setIsPlanModalOpen(!isPlanModalOpen)}
          activeOpacity={0.8}
        >
          <Text style={styles.postPlanButtonText}>
            {isPlanModalOpen ? 'Cancel' : '📝 Set My Trip'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Trip Planner Drawer */}
      {isPlanModalOpen && (
        <View style={styles.planDrawer}>
          <Text style={styles.planDrawerTitle}>Register Your Trip Intentions</Text>
          <Text style={styles.planDrawerSub}>
            We match you with travelers visiting {regionName} within ±1 month.
          </Text>

          <Text style={styles.inputLabel}>Select Travel Style:</Text>
          <View style={styles.stylePickerRow}>
            {(['BACKPACKER', 'WORKATION', 'LEISURE', 'BUDGET'] as TravelStyle[]).map(
              (st) => {
                const b = getStyleBadge(st);
                const isSelected = planStyle === st;
                return (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.planStyleChip,
                      isSelected && styles.planStyleChipSelected,
                    ]}
                    onPress={() => setPlanStyle(st)}
                  >
                    <Text style={styles.planStyleChipText}>
                      {b.icon} {b.text}
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </View>

          <TouchableOpacity
            style={styles.savePlanSubmitButton}
            onPress={handleSavePlan}
            disabled={isSubmittingPlan}
          >
            {isSubmittingPlan ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.savePlanSubmitText}>
                Confirm My {selectedMonth} Trip
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Month Window Selector Chips */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Target Month Window:</Text>
        <View style={styles.monthChipsRow}>
          {MONTH_OPTIONS.map((m) => {
            const isSelected = selectedMonth === m.value;
            return (
              <TouchableOpacity
                key={m.value}
                style={[
                  styles.monthChip,
                  isSelected && styles.monthChipSelected,
                ]}
                onPress={() => onSelectMonth(m.value)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.monthChipText,
                    isSelected && styles.monthChipTextSelected,
                  ]}
                >
                  📅 {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Travel Style Filter Horizontal Bar */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Filter by Travel Style:</Text>
        <View style={styles.styleChipsRow}>
          {STYLE_OPTIONS.map((st) => {
            const isSelected = selectedTravelStyle === st.value;
            return (
              <TouchableOpacity
                key={st.value}
                style={[
                  styles.styleFilterChip,
                  isSelected && styles.styleFilterChipSelected,
                ]}
                onPress={() => onSelectTravelStyle(st.value)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.styleFilterChipText,
                    isSelected && styles.styleFilterChipTextSelected,
                  ]}
                >
                  {st.icon} {st.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Privacy Safeguard Callout */}
      <View style={styles.privacyCard}>
        <Text style={styles.privacyIcon}>🔒</Text>
        <Text style={styles.privacyText}>
          <Text style={styles.privacyBold}>Privacy-by-Design:</Text> Phone numbers and
          emails are 100% hidden. Contact info is never revealed until both travelers
          mutually accept.
        </Text>
      </View>

      {/* Matched Traveler Cards List */}
      <View style={styles.cardsListContainer}>
        {isLoading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color="#2B6CB0" />
            <Text style={styles.loadingText}>Searching overlapping trips...</Text>
          </View>
        ) : matches.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎒</Text>
            <Text style={styles.emptyTitle}>No travelers found for this window</Text>
            <Text style={styles.emptySub}>
              Be the first to set your trip plan for {selectedMonth} or try switching
              months above!
            </Text>
          </View>
        ) : (
          matches.map((buddy) => {
            const styleBadge = getStyleBadge(buddy.travelStyle);
            const isRequested = sentRequestUserIds.includes(buddy.id);
            const windowText = formatMonthWindow(
              buddy.travelStartMonth,
              buddy.travelEndMonth
            );

            return (
              <View key={buddy.id} style={styles.buddyCard}>
                {/* Top Row: Avatar + Info */}
                <View style={styles.cardHeaderRow}>
                  <Image
                    source={{
                      uri:
                        buddy.avatarUrl ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                    }}
                    style={styles.avatarImage}
                  />

                  <View style={styles.headerInfoCol}>
                    <View style={styles.nameBadgeRow}>
                      <Text style={styles.travelerName}>{buddy.name}</Text>
                      <VerificationBadge
                        level={buddy.verificationLevel}
                        isIdVerified={buddy.isIdVerified}
                        size="small"
                      />
                    </View>

                    <View style={styles.chipsRow}>
                      <View
                        style={[
                          styles.travelStyleBadge,
                          { backgroundColor: styleBadge.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.travelStyleBadgeText,
                            { color: styleBadge.color },
                          ]}
                        >
                          {styleBadge.icon} {styleBadge.text}
                        </Text>
                      </View>

                      <View style={styles.overlapChip}>
                        <Text style={styles.overlapChipText}>🗓️ {windowText}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Bio Snippet */}
                {buddy.bio && (
                  <Text style={styles.bioText} numberOfLines={2}>
                    "{buddy.bio}"
                  </Text>
                )}

                {/* Bottom Action Footer */}
                <View style={styles.cardFooterRow}>
                  <View style={styles.matchScoreCol}>
                    <Text style={styles.matchScoreLabel}>COMPATIBILITY</Text>
                    <Text style={styles.matchScoreValue}>
                      {buddy.matchScore ? `${buddy.matchScore}% Match` : '90% Match'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.connectButton,
                      isRequested && styles.connectButtonSent,
                    ]}
                    onPress={() => onConnect(buddy)}
                    disabled={isRequested}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.connectButtonText,
                        isRequested && styles.connectButtonTextSent,
                      ]}
                    >
                      {isRequested ? '✓ Request Sent' : '🤝 Connect & Plan'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headerBanner: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTextGroup: {
    flex: 1,
    marginRight: 12,
  },
  headerEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  postPlanButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  postPlanButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  planDrawer: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 16,
  },
  planDrawerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  planDrawerSub: {
    fontSize: 12,
    color: '#3B82F6',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  stylePickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  planStyleChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  planStyleChipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  planStyleChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  savePlanSubmitButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  savePlanSubmitText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  filterSection: {
    marginBottom: 14,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  monthChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  monthChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  monthChipSelected: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  monthChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  monthChipTextSelected: {
    color: '#FFFFFF',
  },
  styleChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  styleFilterChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  styleFilterChipSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  styleFilterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  styleFilterChipTextSelected: {
    color: '#4F46E5',
    fontWeight: '700',
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  privacyIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  privacyText: {
    fontSize: 11,
    color: '#991B1B',
    flex: 1,
    lineHeight: 15,
  },
  privacyBold: {
    fontWeight: '700',
  },
  cardsListContainer: {
    gap: 12,
  },
  buddyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: '#CBD5E1',
  },
  headerInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  travelerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  travelStyleBadge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  travelStyleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  overlapChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  overlapChipText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  bioText: {
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
    lineHeight: 17,
    marginBottom: 12,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  matchScoreCol: {
    justifyContent: 'center',
  },
  matchScoreLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  matchScoreValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  connectButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectButtonSent: {
    backgroundColor: '#E2E8F0',
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  connectButtonTextSent: {
    color: '#64748B',
  },
  centerLoading: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748B',
  },
  emptyContainer: {
    paddingVertical: 36,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
});

