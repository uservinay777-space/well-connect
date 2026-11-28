import React from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { GroupTripCardDTO } from '@local-connect/types';

interface GroupTripDetailModalProps {
  visible: boolean;
  trip: GroupTripCardDTO | null;
  onClose: () => void;
  onJoin: (tripId: string) => void;
}

export const GroupTripDetailModal: React.FC<GroupTripDetailModalProps> = ({
  visible,
  trip,
  onClose,
  onJoin,
}) => {
  if (!trip) return null;

  const isQuorumReached =
    trip.status === 'QUORUM_REACHED' || trip.remainingForQuorum === 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerInfo}>
              <Text style={styles.eyebrow}>GROUP TRIP DETAILS</Text>
              <Text style={styles.title}>{trip.title}</Text>
              <Text style={styles.regionText}>
                📍 {trip.destinationRegionName || 'Open Destination'} · Target{' '}
                {new Date(trip.targetMonth).toLocaleDateString('default', {
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Quorum Progress Banner */}
            <View
              style={[
                styles.quorumBanner,
                isQuorumReached
                  ? styles.quorumBannerGreen
                  : styles.quorumBannerOrange,
              ]}
            >
              <View style={styles.quorumRow}>
                <Text style={styles.quorumIcon}>
                  {isQuorumReached ? '🎉' : '⏳'}
                </Text>
                <View style={styles.quorumTextCol}>
                  <Text
                    style={[
                      styles.quorumTitle,
                      isQuorumReached
                        ? styles.quorumTitleGreen
                        : styles.quorumTitleOrange,
                    ]}
                  >
                    {isQuorumReached
                      ? 'Milestone Quorum Reached!'
                      : `${trip.remainingForQuorum} more traveler needed for quorum`}
                  </Text>
                  <Text style={styles.quorumSub}>
                    {trip.currentMemberCount} travelers joined towards minimum{' '}
                    {trip.minQuorum} required to lock bulk discount rates.
                  </Text>
                </View>
              </View>
            </View>

            {/* Description */}
            {trip.description && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trip Description</Text>
                <Text style={styles.bodyText}>{trip.description}</Text>
              </View>
            )}

            {/* Partner Hotel Deal Breakdown */}
            {trip.selectedHotel && (
              <View style={styles.section}>
                <View style={styles.dealSectionHeader}>
                  <Text style={styles.sectionTitle}>
                    🏨 Negotiated Hotel Allocation
                  </Text>
                  <View style={styles.discountPill}>
                    <Text style={styles.discountPillText}>
                      {trip.selectedHotel.discountPercentage}% GROUP DISCOUNT
                    </Text>
                  </View>
                </View>

                {trip.selectedHotel.images &&
                  trip.selectedHotel.images.length > 0 && (
                    <Image
                      source={{ uri: trip.selectedHotel.images[0] }}
                      style={styles.hotelImage}
                    />
                  )}

                <Text style={styles.hotelName}>{trip.selectedHotel.name}</Text>
                <Text style={styles.hotelAddress}>
                  {trip.selectedHotel.address}
                </Text>

                {/* Price Breakdown Card */}
                <View style={styles.priceBreakdownCard}>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Standard Base Rack Rate:</Text>
                    <Text style={styles.priceValueStrike}>
                      ₹{trip.selectedHotel.baseRackRate}/night
                    </Text>
                  </View>

                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabelBold}>
                      Negotiated Group Rate (8+ rooms):
                    </Text>
                    <Text style={styles.priceValueGroup}>
                      ₹{trip.selectedHotel.groupDiscountRate}/night
                    </Text>
                  </View>

                  <View style={styles.savingsRow}>
                    <Text style={styles.savingsLabel}>
                      💰 Your Guaranteed Savings:
                    </Text>
                    <Text style={styles.savingsValue}>
                      ₹{trip.selectedHotel.savingsPerNightInr}/night per room
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Commitment Guarantee Notice */}
            <View style={styles.guaranteeBox}>
              <Text style={styles.guaranteeIcon}>🛡️</Text>
              <Text style={styles.guaranteeText}>
                <Text style={styles.guaranteeBold}>No Upfront Risk:</Text> Joining
                holds your reservation in the pooled bulk order. Hotel deposit is
                only requested once quorum is fully locked.
              </Text>
            </View>
          </ScrollView>

          {/* Action Footer */}
          <View style={styles.footerRow}>
            {trip.isUserMember ? (
              <View style={styles.alreadyJoinedBanner}>
                <Text style={styles.alreadyJoinedText}>
                  ✓ You are already committed to this group trip
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.commitButton,
                  isQuorumReached
                    ? styles.commitButtonGreen
                    : styles.commitButtonBlue,
                ]}
                onPress={() => {
                  onJoin(trip.id);
                  onClose();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.commitButtonText}>
                  {isQuorumReached
                    ? '🎉 Commit & Claim Group Discount'
                    : '🤝 Join Trip & Help Unlock Quorum'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '88%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
    marginBottom: 12,
  },
  headerInfo: {
    flex: 1,
    marginRight: 10,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  regionText: {
    fontSize: 12,
    color: '#64748B',
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    fontSize: 18,
    color: '#94A3B8',
    fontWeight: '700',
  },
  quorumBanner: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  quorumBannerGreen: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  quorumBannerOrange: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  quorumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quorumIcon: {
    fontSize: 22,
  },
  quorumTextCol: {
    flex: 1,
  },
  quorumTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  quorumTitleGreen: {
    color: '#065F46',
  },
  quorumTitleOrange: {
    color: '#92400E',
  },
  quorumSub: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  bodyText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  dealSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  discountPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  hotelImage: {
    width: '100%',
    height: 140,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#E2E8F0',
  },
  hotelName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  hotelAddress: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 10,
  },
  priceBreakdownCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  priceLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  priceLabelBold: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  priceValueStrike: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  priceValueGroup: {
    fontSize: 14,
    fontWeight: '800',
    color: '#15803D',
  },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    marginTop: 4,
  },
  savingsLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  savingsValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  guaranteeIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  guaranteeText: {
    fontSize: 11,
    color: '#1E40AF',
    flex: 1,
    lineHeight: 15,
  },
  guaranteeBold: {
    fontWeight: '700',
  },
  footerRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  alreadyJoinedBanner: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  alreadyJoinedText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  commitButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  commitButtonBlue: {
    backgroundColor: '#2563EB',
  },
  commitButtonGreen: {
    backgroundColor: '#059669',
  },
  commitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

