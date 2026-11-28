import React from 'react';
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { EmergencyContact } from '@local-connect/types';

interface EmergencyContactCardProps {
  contact: EmergencyContact;
}

export const EmergencyContactCard: React.FC<EmergencyContactCardProps> = ({
  contact,
}) => {
  const { entityName, category, phoneNumber, alternateNumber, address, isTollFree } =
    contact;

  const handleCall = async () => {
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
    const url = `tel:${cleanNumber}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Emergency Call', `Dialing ${phoneNumber}`);
    }
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.infoCol}>
        <View style={styles.tagRow}>
          <Text style={styles.categoryBadge}>
            {category.replace('_', ' ')}
          </Text>
          {isTollFree && <Text style={styles.tollFreeBadge}>TOLL FREE</Text>}
        </View>

        <Text style={styles.entityName}>{entityName}</Text>
        <Text style={styles.address} numberOfLines={1}>
          {address}
        </Text>
        <Text style={styles.phoneText}>
          📞 {phoneNumber}
          {alternateNumber ? ` / ${alternateNumber}` : ''}
        </Text>
      </View>

      <TouchableOpacity style={styles.callButton} onPress={handleCall}>
        <Text style={styles.callButtonText}>CALL NOW</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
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
  infoCol: {
    flex: 1,
    marginRight: 10,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C53030',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tollFreeBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: '#22543D',
    backgroundColor: '#C6F6D5',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  entityName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A202C',
  },
  address: {
    fontSize: 11,
    color: '#718096',
    marginTop: 1,
  },
  phoneText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E53E3E',
    marginTop: 4,
  },
  callButton: {
    backgroundColor: '#E53E3E',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});

