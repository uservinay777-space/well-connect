import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { GroupTripCardDTO } from '@local-connect/types';

interface GroupTripCardProps {
  trip: GroupTripCardDTO;
  onPress: () => void;
  onJoin: () => void;
}

export const GroupTripCard: React.FC<GroupTripCardProps> = ({
  trip,
  onPress,
  onJoin,
}) => {
  const isQuorumReached =
    trip.status === 'QUORUM_REACHED' || trip.remainingForQuorum === 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Top Header: Creator + Status */}
      <View style={styles.headerRow}>
        <View style={styles.creatorInfo}>
          <Image
            source={{
              uri:
                trip.creatorAvatarUrl ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            }}
            style={styles.avatar}
          />
          <View>
            <Text style={styles.creatorName}>{trip.creatorName}</Text>
            <Text style={styles.regionSub}>
              📍 {trip.destinationRegionName || 'Open Destination'}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.statusPill,
            isQuorumReached ? styles.statusPillReached : styles.statusPillProposing,
          ]}
        >
          <Text
            style={[
              styles.statusPillText,
              isQuorumReached
                ? styles.statusPillTextReached
                : styles.statusPillTextProposing,
            ]}
          >
            {isQuorumReached ? '🎉 QUORUM UNLOCKED' : '⏳ POOLING MEMBERS'}
          </Text>
        </View>
      </View>

      {/* Title & Description */}
      <Text style={styles.title}>{trip.title}</Text>
      {trip.description && (
        <Text style={styles.description} numberOfLines={2}>
          {trip.description}
        </Text>
      )}

      {/* Progress Bar Container */}
      <View style={styles.progressContainer}>
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressCountText}>
            👥 <Text style={styles.boldText}>{trip.currentMemberCount}</Text> of{' '}
            <Text style={styles.boldText}>{trip.minQuorum}</Text> Quorum
            {trip.targetGroupSize > trip.minQuorum
              ? ` (Max ${trip.targetGroupSize})`
              : ''}
          </Text>
          <Text
            style={[
              styles.progressPercentText,
              isQuorumReached && styles.progressPercentTextGreen,
            ]}
          >
            {trip.quorumProgressPercentage}%
          </Text>
        </View>

        {/* Progress Bar Track */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              isQuorumReached ? styles.progressBarFillGreen : styles.progressBarFillBlue,
              { width: `${Math.min(100, trip.quorumProgressPercentage)}%` },
            ]}
          />
        </View>

        {/* Milestone Callout */}
        <View
          style={[
            styles.milestoneCallout,
            isQuorumReached
              ? styles.milestoneCalloutGreen
              : styles.milestoneCalloutOrange,
          ]}
        >
          <Text
            style={[
              styles.milestoneText,
              isQuorumReached
                ? styles.milestoneTextGreen
                : styles.milestoneTextOrange,
            ]}
          >
            {isQuorumReached
              ? '✨ 25-30% Bulk Group Discount Unlocked at Partner Hotels!'
              : `⚡ Just ${trip.remainingForQuorum} more traveler unlocks up to ₹${trip.maxSavingsPerNightInr}/night hotel discount!`}
          </Text>
        </View>
      </View>

      {/* Unlocked Hotel Deal Highlight */}
      {trip.selectedHotel && (
        <View style={styles.hotelDealBox}>
          <View style={styles.hotelDealHeader}>
            <Text style={styles.hotelDealEyebrow}>
              {isQuorumReached ? 'UNLOCKED PARTNER DEAL' : 'TARGET PARTNER DEAL'}
            </Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>
                {trip.selectedHotel.discountPercentage}% OFF
              </Text>
            </View>
          </View>

          <Text style={styles.hotelName}>{trip.selectedHotel.name}</Text>

          <View style={styles.rateRow}>
            <Text style={styles.strikeRackRate}>
              ₹{trip.selectedHotel.baseRackRate}
            </Text>
            <Text style={styles.groupRate}>
              ₹{trip.selectedHotel.groupDiscountRate}
              <Text style={styles.perNight}> / night</Text>
            </Text>
            <View style={styles.savingsPill}>
              <Text style={styles.savingsPillText}>
                Save ₹{trip.selectedHotel.savingsPerNightInr}/night
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Action Footer */}
      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.viewDetailLink} onPress={onPress}>
          <Text style={styles.viewDetailText}>View Members & Polls →</Text>
        </TouchableOpacity>

        {trip.isUserMember ? (
          <View style={styles.joinedBadge}>
            <Text style={styles.joinedBadgeText}>✓ You're Joined</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.joinButton,
              isQuorumReached ? styles.joinButtonGreen : styles.joinButtonBlue,
            ]}
            onPress={onJoin}
            activeOpacity={0.8}
          >
            <Text style={styles.joinButtonText}>
              {isQuorumReached ? 'Join & Claim Deal' : 'Join Group (Free)'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#CBD5E1',
  },
  creatorName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  regionSub: {
    fontSize: 11,
    color: '#64748B',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusPillReached: {
    backgroundColor: '#DEF7EC',
  },
  statusPillProposing: {
    backgroundColor: '#FEF3C7',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statusPillTextReached: {
    color: '#03543F',
  },
  statusPillTextProposing: {
    color: '#92400E',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
    marginBottom: 12,
  },
  progressContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressCountText: {
    fontSize: 12,
    color: '#334155',
  },
  boldText: {
    fontWeight: '700',
    color: '#0F172A',
  },
  progressPercentText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2563EB',
  },
  progressPercentTextGreen: {
    color: '#059669',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressBarFillBlue: {
    backgroundColor: '#2563EB',
  },
  progressBarFillGreen: {
    backgroundColor: '#10B981',
  },
  milestoneCallout: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  milestoneCalloutGreen: {
    backgroundColor: '#ECFDF5',
  },
  milestoneCalloutOrange: {
    backgroundColor: '#FFFBEB',
  },
  milestoneText: {
    fontSize: 11,
    fontWeight: '700',
  },
  milestoneTextGreen: {
    color: '#047857',
  },
  milestoneTextOrange: {
    color: '#B45309',
  },
  hotelDealBox: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  hotelDealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  hotelDealEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.6,
  },
  discountBadge: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  discountBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  hotelName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14532D',
    marginBottom: 4,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  strikeRackRate: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  groupRate: {
    fontSize: 15,
    fontWeight: '800',
    color: '#15803D',
  },
  perNight: {
    fontSize: 10,
    fontWeight: '400',
    color: '#64748B',
  },
  savingsPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  savingsPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  viewDetailLink: {
    paddingVertical: 4,
  },
  viewDetailText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
  },
  joinedBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  joinedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  joinButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  joinButtonBlue: {
    backgroundColor: '#2563EB',
  },
  joinButtonGreen: {
    backgroundColor: '#059669',
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

