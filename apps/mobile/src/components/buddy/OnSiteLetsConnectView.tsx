import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type {
  OnSiteNearbyCard,
  PublicBuddyProfile,
} from '@local-connect/types';
import { VerificationBadge } from '../common/VerificationBadge';

interface OnSiteLetsConnectViewProps {
  regionName: string;
  isDiscoverable: boolean;
  discoverabilityExpiresAt: Date | null;
  onToggleDiscoverable: (enabled: boolean) => Promise<void>;
  nearbyBuddies: OnSiteNearbyCard[];
  onSendWave: (buddy: OnSiteNearbyCard) => void;
  sentRequestUserIds: string[];
  mutualMatchedUser: PublicBuddyProfile | null;
  onDismissMutualMatch: () => void;
  isLoading: boolean;
  onRefreshNearby: () => void;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `~${meters}m away`;
  }
  return `~${(meters / 1000).toFixed(1)} km away`;
}

function getCountdownText(expiresAt: Date | null): string {
  if (!expiresAt) return '';
  const diffMs = expiresAt.getTime() - Date.now();
  if (diffMs <= 0) return 'Expired';
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (hours > 0) {
    return `${hours}h ${mins}m remaining`;
  }
  return `${mins}m remaining`;
}

export const OnSiteLetsConnectView: React.FC<OnSiteLetsConnectViewProps> = ({
  regionName,
  isDiscoverable,
  discoverabilityExpiresAt,
  onToggleDiscoverable,
  nearbyBuddies,
  onSendWave,
  sentRequestUserIds,
  mutualMatchedUser,
  onDismissMutualMatch,
  isLoading,
  onRefreshNearby,
}) => {
  const [countdown, setCountdown] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<
    { sender: 'me' | 'them'; text: string; time: string }[]
  >([
    {
      sender: 'them',
      text: 'Hey! Saw you are also around here exploring local spots. Want to check out the heritage trail or grab lunch?',
      time: 'Just now',
    },
  ]);
  const [messageInput, setMessageInput] = useState('');

  // Update countdown every 30 seconds
  useEffect(() => {
    if (!discoverabilityExpiresAt) {
      setCountdown('');
      return;
    }
    const update = () => {
      setCountdown(getCountdownText(discoverabilityExpiresAt));
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, [discoverabilityExpiresAt]);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      {
        sender: 'me',
        text: messageInput.trim(),
        time: 'Just now',
      },
    ]);
    setMessageInput('');
  };

  return (
    <View style={styles.container}>
      {/* Master Toggle Banner */}
      <View
        style={[
          styles.toggleCard,
          isDiscoverable ? styles.toggleCardActive : styles.toggleCardInactive,
        ]}
      >
        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <View style={styles.statusPillRow}>
              <View
                style={[
                  styles.pulseDot,
                  isDiscoverable ? styles.pulseDotActive : styles.pulseDotInactive,
                ]}
              />
              <Text
                style={[
                  styles.statusPillText,
                  isDiscoverable
                    ? styles.statusPillTextActive
                    : styles.statusPillTextInactive,
                ]}
              >
                {isDiscoverable ? 'RADAR ACTIVE (5KM)' : 'RADAR PAUSED'}
              </Text>
            </View>

            <Text style={styles.toggleTitle}>
              {isDiscoverable
                ? "Let's Connect Mode Active"
                : "Enable Let's Connect"}
            </Text>

            <Text style={styles.toggleSubtitle}>
              {isDiscoverable
                ? `Visible to verified travelers in ${regionName}. ${countdown}`
                : 'Share approximate proximity with verified travelers for 4 hours.'}
            </Text>
          </View>

          <Switch
            value={isDiscoverable}
            onValueChange={onToggleDiscoverable}
            trackColor={{ false: '#CBD5E1', true: '#10B981' }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Safety Disclaimer Banner */}
        <View style={styles.safetyDisclaimer}>
          <Text style={styles.safetyIcon}>🛡️</Text>
          <Text style={styles.safetyText}>
            <Text style={styles.safetyBold}>Safety Guarantee:</Text> Mutual opt-in
            only. Phone numbers are hidden. Discoverability automatically expires in 4
            hours. Exact GPS coords are never exposed.
          </Text>
        </View>
      </View>

      {/* Proximity Radar Header */}
      <View style={styles.radarHeaderRow}>
        <View>
          <Text style={styles.radarSectionTitle}>
            📍 Travelers Nearby ({nearbyBuddies.length})
          </Text>
          <Text style={styles.radarSectionSub}>
            Within 5km radius in {regionName}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefreshNearby}
          disabled={isLoading}
        >
          <Text style={styles.refreshButtonText}>
            {isLoading ? 'Scanning...' : '🔄 Refresh'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Radar Deck */}
      {!isDiscoverable ? (
        <View style={styles.pausedNoticeCard}>
          <Text style={styles.pausedIcon}>📡</Text>
          <Text style={styles.pausedTitle}>Radar is Currently Off</Text>
          <Text style={styles.pausedSub}>
            Turn on the switch above to make yourself discoverable and see live
            verified travelers around your current location.
          </Text>
          <TouchableOpacity
            style={styles.enableNowButton}
            onPress={() => onToggleDiscoverable(true)}
          >
            <Text style={styles.enableNowButtonText}>
              Turn On for 4 Hours
            </Text>
          </TouchableOpacity>
        </View>
      ) : isLoading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Scanning 5km spatial radius...</Text>
        </View>
      ) : nearbyBuddies.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>No travelers within 5km right now</Text>
          <Text style={styles.emptySub}>
            Your radar remains active. We will notify you when another verified
            traveler turns on Let's Connect in {regionName}!
          </Text>
        </View>
      ) : (
        <View style={styles.buddiesList}>
          {nearbyBuddies.map((buddy) => {
            const isRequested = sentRequestUserIds.includes(buddy.id);
            const distText = formatDistance(buddy.distanceMeters);

            return (
              <View key={buddy.id} style={styles.nearbyCard}>
                <View style={styles.cardTopRow}>
                  <Image
                    source={{
                      uri:
                        buddy.avatarUrl ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                    }}
                    style={styles.avatar}
                  />

                  <View style={styles.cardInfoCol}>
                    <View style={styles.nameRow}>
                      <Text style={styles.buddyName}>{buddy.name}</Text>
                      <VerificationBadge
                        level={buddy.verificationLevel}
                        isIdVerified={buddy.isIdVerified}
                        size="small"
                      />
                    </View>

                    <View style={styles.spatialMetaRow}>
                      <View style={styles.distPill}>
                        <Text style={styles.distPillText}>📍 {distText}</Text>
                      </View>
                      <Text style={styles.activeTimeText}>
                        Active {buddy.lastActiveMinutesAgo}m ago
                      </Text>
                    </View>
                  </View>
                </View>

                {buddy.bio && (
                  <Text style={styles.bioSnippet} numberOfLines={2}>
                    "{buddy.bio}"
                  </Text>
                )}

                <View style={styles.cardActionRow}>
                  <View style={styles.privacyTag}>
                    <Text style={styles.privacyTagText}>🔒 Masked Contact</Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.waveButton,
                      isRequested && styles.waveButtonSent,
                    ]}
                    onPress={() => onSendWave(buddy)}
                    disabled={isRequested}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.waveButtonText,
                        isRequested && styles.waveButtonTextSent,
                      ]}
                    >
                      {isRequested ? '👋 Wave Sent' : '👋 Send Wave / Connect'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* In-App Chat Modal Placeholder for Mutual Opt-In Matches */}
      <Modal
        visible={mutualMatchedUser !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={onDismissMutualMatch}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.chatModalContent}>
            {/* Header */}
            <View style={styles.chatModalHeader}>
              <View style={styles.chatHeaderAvatarRow}>
                <Image
                  source={{
                    uri:
                      mutualMatchedUser?.avatarUrl ||
                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                  }}
                  style={styles.chatAvatar}
                />
                <View>
                  <View style={styles.chatNameBadgeRow}>
                    <Text style={styles.chatHeaderName}>
                      {mutualMatchedUser?.name}
                    </Text>
                    {mutualMatchedUser && (
                      <VerificationBadge
                        level={mutualMatchedUser.verificationLevel}
                        isIdVerified={mutualMatchedUser.isIdVerified}
                        size="small"
                      />
                    )}
                  </View>
                  <Text style={styles.chatHeaderSub}>
                    🎉 Mutual Connection Established!
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={onDismissMutualMatch}
                style={styles.closeChatButton}
              >
                <Text style={styles.closeChatButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Privacy Shield Notice */}
            <View style={styles.chatPrivacyNotice}>
              <Text style={styles.chatPrivacyIcon}>🔒</Text>
              <Text style={styles.chatPrivacyText}>
                Encrypted in-app coordination. Real phone numbers & emails remain
                private and hidden.
              </Text>
            </View>

            {/* Simulated Chat Messages */}
            <View style={styles.chatMessagesContainer}>
              {chatMessages.map((msg, index) => {
                const isMe = msg.sender === 'me';
                return (
                  <View
                    key={index}
                    style={[
                      styles.chatBubble,
                      isMe ? styles.chatBubbleMe : styles.chatBubbleThem,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chatBubbleText,
                        isMe ? styles.chatBubbleTextMe : styles.chatBubbleTextThem,
                      ]}
                    >
                      {msg.text}
                    </Text>
                    <Text
                      style={[
                        styles.chatTimeText,
                        isMe ? styles.chatTimeTextMe : styles.chatTimeTextThem,
                      ]}
                    >
                      {msg.time}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Input Row */}
            <View style={styles.chatInputRow}>
              <TextInput
                style={styles.chatTextInput}
                placeholder="Type a safe meetup coordination message..."
                placeholderTextColor="#94A3B8"
                value={messageInput}
                onChangeText={setMessageInput}
                onSubmitEditing={handleSendMessage}
              />
              <TouchableOpacity
                style={styles.chatSendButton}
                onPress={handleSendMessage}
              >
                <Text style={styles.chatSendButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  toggleCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  toggleCardActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#6EE7B7',
  },
  toggleCardInactive: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  toggleTextCol: {
    flex: 1,
    marginRight: 12,
  },
  statusPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  pulseDotActive: {
    backgroundColor: '#10B981',
  },
  pulseDotInactive: {
    backgroundColor: '#94A3B8',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  statusPillTextActive: {
    color: '#059669',
  },
  statusPillTextInactive: {
    color: '#64748B',
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  toggleSubtitle: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  safetyDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  safetyIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  safetyText: {
    fontSize: 11,
    color: '#334155',
    flex: 1,
    lineHeight: 15,
  },
  safetyBold: {
    fontWeight: '700',
  },
  radarHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  radarSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  radarSectionSub: {
    fontSize: 11,
    color: '#64748B',
  },
  refreshButton: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  refreshButtonText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  pausedNoticeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
  },
  pausedIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  pausedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 4,
  },
  pausedSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 16,
  },
  enableNowButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  enableNowButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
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
  emptyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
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
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
  buddiesList: {
    gap: 12,
  },
  nearbyCard: {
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
  cardTopRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
    backgroundColor: '#CBD5E1',
  },
  cardInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  buddyName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  spatialMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  distPill: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  distPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  activeTimeText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  bioSnippet: {
    fontSize: 12,
    color: '#475569',
    fontStyle: 'italic',
    lineHeight: 17,
    marginBottom: 10,
  },
  cardActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  privacyTag: {
    backgroundColor: '#F8FAFC',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  privacyTagText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  waveButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  waveButtonSent: {
    backgroundColor: '#E2E8F0',
  },
  waveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  waveButtonTextSent: {
    color: '#64748B',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  chatModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '80%',
  },
  chatModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  chatHeaderAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chatAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CBD5E1',
  },
  chatNameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chatHeaderName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  chatHeaderSub: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '600',
  },
  closeChatButton: {
    padding: 8,
  },
  closeChatButtonText: {
    fontSize: 18,
    color: '#64748B',
    fontWeight: '700',
  },
  chatPrivacyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 8,
    marginTop: 10,
    marginBottom: 12,
  },
  chatPrivacyIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  chatPrivacyText: {
    fontSize: 11,
    color: '#1E40AF',
    flex: 1,
  },
  chatMessagesContainer: {
    paddingVertical: 8,
    gap: 10,
    minHeight: 140,
  },
  chatBubble: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 12,
  },
  chatBubbleThem: {
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 2,
  },
  chatBubbleMe: {
    backgroundColor: '#2563EB',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 2,
  },
  chatBubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  chatBubbleTextThem: {
    color: '#1E293B',
  },
  chatBubbleTextMe: {
    color: '#FFFFFF',
  },
  chatTimeText: {
    fontSize: 9,
    marginTop: 4,
  },
  chatTimeTextThem: {
    color: '#94A3B8',
    alignSelf: 'flex-start',
  },
  chatTimeTextMe: {
    color: '#DBEAFE',
    alignSelf: 'flex-end',
  },
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 10,
    marginTop: 8,
  },
  chatTextInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  chatSendButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  chatSendButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

