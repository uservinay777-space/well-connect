import React from 'react';
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { EmergencyContact } from '@local-connect/types';

interface EmergencyDrawerProps {
  visible: boolean;
  onClose: () => void;
  emergencyContacts: EmergencyContact[];
  regionName?: string;
}

export const EmergencyDrawer: React.FC<EmergencyDrawerProps> = ({
  visible,
  onClose,
  emergencyContacts,
  regionName,
}) => {
  const handleDial = async (phoneNumber: string, entityName: string) => {
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanNumber}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'Dial Emergency Service',
          `Connect directly to ${entityName} at: ${phoneNumber}`
        );
      }
    } catch {
      Alert.alert(
        'Emergency Service',
        `Call ${entityName} manually at: ${phoneNumber}`
      );
    }
  };

  const getCategoryTheme = (cat: string) => {
    switch (cat) {
      case 'POLICE':
        return { icon: '👮', color: '#C53030', bg: '#FFF5F5' };
      case 'HOSPITAL':
      case 'AMBULANCE':
        return { icon: '🏥', color: '#E53E3E', bg: '#FFF5F5' };
      case 'WOMEN_SAFETY':
        return { icon: '🛡️', color: '#805AD5', bg: '#FAF5FF' };
      case 'TOURIST_HELPLINE':
        return { icon: '🗺️', color: '#2B6CB0', bg: '#EBF8FF' };
      default:
        return { icon: '🚨', color: '#C53030', bg: '#FFF5F5' };
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.drawerCard}>
          {/* Top Grab Handle */}
          <View style={styles.grabHandleRow}>
            <View style={styles.grabHandle} />
          </View>

          {/* Offline Resiliency Banner */}
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineShield}>🛡️</Text>
            <View style={styles.offlineBannerTextCol}>
              <Text style={styles.offlineBannerTitle}>
                Available Offline - Zero Network Required
              </Text>
              <Text style={styles.offlineBannerSubtitle}>
                Pre-cached for {regionName || 'this region'}. Direct hardware cellular dialer bypasses internet outages.
              </Text>
            </View>
          </View>

          {/* Drawer Title & Close Button */}
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.drawerTitle}>
                🚨 Emergency & Support
              </Text>
              <Text style={styles.drawerSubtitle}>
                {emergencyContacts.length} verified hotlines for {regionName || 'your current zone'}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
              <Text style={styles.closeCircleText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Itemized Emergency Hotlines */}
          <ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {emergencyContacts.map((contact) => {
              const theme = getCategoryTheme(contact.category);
              return (
                <View key={contact.id} style={styles.contactCard}>
                  <View style={styles.contactLeft}>
                    <View style={styles.badgeRow}>
                      <View
                        style={[
                          styles.catBadge,
                          { backgroundColor: theme.bg },
                        ]}
                      >
                        <Text
                          style={[styles.catBadgeText, { color: theme.color }]}
                        >
                          {theme.icon} {contact.category.replace('_', ' ')}
                        </Text>
                      </View>

                      {contact.isTollFree && (
                        <View style={styles.tollFreeBadge}>
                          <Text style={styles.tollFreeText}>TOLL FREE</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.entityName}>{contact.entityName}</Text>
                    <Text style={styles.addressText} numberOfLines={1}>
                      {contact.address}
                    </Text>

                    <Text style={styles.phoneDisplay}>
                      {contact.phoneNumber}
                      {contact.alternateNumber
                        ? ` / ${contact.alternateNumber}`
                        : ''}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.callNowButton}
                    onPress={() =>
                      handleDial(contact.phoneNumber, contact.entityName)
                    }
                  >
                    <Text style={styles.callNowButtonText}>📞 Call Now</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>

          {/* Bottom Close Bar */}
          <TouchableOpacity style={styles.dismissBar} onPress={onClose}>
            <Text style={styles.dismissBarText}>Close Emergency Drawer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  drawerCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingBottom: 24,
  },
  grabHandleRow: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  grabHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E0',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FFF4',
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C6F6D5',
    marginBottom: 12,
  },
  offlineShield: {
    fontSize: 22,
    marginRight: 10,
  },
  offlineBannerTextCol: {
    flex: 1,
  },
  offlineBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#22543D',
  },
  offlineBannerSubtitle: {
    fontSize: 11,
    color: '#276749',
    marginTop: 2,
    lineHeight: 15,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
  },
  drawerSubtitle: {
    fontSize: 12,
    color: '#718096',
    marginTop: 2,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EDF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeCircleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4A5568',
  },
  scrollList: {
    paddingHorizontal: 16,
    maxHeight: 380,
  },
  scrollContent: {
    paddingBottom: 10,
    gap: 10,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FED7D7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  contactLeft: {
    flex: 1,
    marginRight: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginBottom: 4,
  },
  catBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  tollFreeBadge: {
    backgroundColor: '#C6F6D5',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tollFreeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#22543D',
  },
  entityName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A202C',
  },
  addressText: {
    fontSize: 11,
    color: '#718096',
    marginTop: 2,
  },
  phoneDisplay: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E53E3E',
    marginTop: 4,
  },
  callNowButton: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  callNowButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  dismissBar: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    backgroundColor: '#EDF2F7',
    borderRadius: 10,
    alignItems: 'center',
  },
  dismissBarText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4A5568',
  },
});

