import React from 'react';
import { StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import type { VerificationLevel } from '@local-connect/types';

interface VerificationBadgeProps {
  level: VerificationLevel;
  isIdVerified?: boolean;
  size?: 'small' | 'medium';
  style?: StyleProp<ViewStyle>;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  level,
  isIdVerified,
  size = 'small',
  style,
}) => {
  const isSmall = size === 'small';

  if (level === 'GOVT_ID_VERIFIED' || isIdVerified) {
    return (
      <View
        style={[
          styles.badgeBase,
          styles.badgeGovtId,
          isSmall ? styles.badgeSmall : styles.badgeMedium,
          style,
        ]}
      >
        <Text style={styles.icon}>🛡️</Text>
        <Text
          style={[
            styles.textGovtId,
            isSmall ? styles.textSmall : styles.textMedium,
          ]}
        >
          Govt ID Verified
        </Text>
      </View>
    );
  }

  if (level === 'SELFIE_VERIFIED') {
    return (
      <View
        style={[
          styles.badgeBase,
          styles.badgeSelfie,
          isSmall ? styles.badgeSmall : styles.badgeMedium,
          style,
        ]}
      >
        <Text style={styles.icon}>🤳</Text>
        <Text
          style={[
            styles.textSelfie,
            isSmall ? styles.textSmall : styles.textMedium,
          ]}
        >
          Photo Verified
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.badgeBase,
        styles.badgeUnverified,
        isSmall ? styles.badgeSmall : styles.badgeMedium,
        style,
      ]}
    >
      <Text style={styles.icon}>⚠️</Text>
      <Text
        style={[
          styles.textUnverified,
          isSmall ? styles.textSmall : styles.textMedium,
        ]}
      >
        Unverified
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badgeBase: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeMedium: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  icon: {
    marginRight: 4,
    fontSize: 11,
  },
  badgeGovtId: {
    backgroundColor: '#DEF7EC',
    borderColor: '#31C48D',
    borderWidth: 1,
  },
  textGovtId: {
    color: '#03543F',
    fontWeight: '700',
  },
  badgeSelfie: {
    backgroundColor: '#E1EFFE',
    borderColor: '#76A9FA',
    borderWidth: 1,
  },
  textSelfie: {
    color: '#1E429F',
    fontWeight: '700',
  },
  badgeUnverified: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
    borderWidth: 1,
  },
  textUnverified: {
    color: '#6B7280',
    fontWeight: '600',
  },
  textSmall: {
    fontSize: 11,
  },
  textMedium: {
    fontSize: 13,
  },
});

