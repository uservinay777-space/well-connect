import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { LanguagePhrase, Region } from '@local-connect/types';

interface LanguageZoneModalProps {
  visible: boolean;
  region: Region | null;
  phrases: LanguagePhrase[];
  onDismiss: () => void;
  onPlayTTS: (text: string, languageCode?: string) => Promise<void>;
}

export const LanguageZoneModal: React.FC<LanguageZoneModalProps> = ({
  visible,
  region,
  phrases,
  onDismiss,
  onPlayTTS,
}) => {
  const greetingPhrase =
    phrases.find((p) => p.category === 'GREETING') || phrases[0];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.icon}>📍</Text>
          <Text style={styles.title}>
            Welcome to {region?.name || 'Your New Travel Region'}!
          </Text>
          <Text style={styles.subtitle}>
            You crossed a state/regional geofence. The primary local dialect here is{' '}
            <Text style={styles.highlight}>
              {greetingPhrase?.languageName || 'the regional dialect'}
            </Text>
            .
          </Text>

          {greetingPhrase && (
            <View style={styles.phraseBox}>
              <Text style={styles.phraseCategory}>Daily Local Greeting</Text>
              <Text style={styles.phraseNative}>
                {greetingPhrase.phraseLocalScript}
              </Text>
              <Text style={styles.phrasePhonetic}>
                "{greetingPhrase.phoneticTranscription}"
              </Text>
              <Text style={styles.phraseEnglish}>
                {greetingPhrase.phraseEnglish}
              </Text>

              <TouchableOpacity
                style={styles.ttsButton}
                onPress={() =>
                  onPlayTTS(
                    greetingPhrase.phraseLocalScript,
                    region?.primaryLanguageCode
                  )
                }
              >
                <Text style={styles.ttsButtonText}>
                  🔊 Listen to Local Pronunciation
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
            <Text style={styles.dismissButtonText}>
              Got It, Explore {region?.name || 'Local'} Feed
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    width: '100%',
    maxWidth: 390,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  icon: {
    fontSize: 34,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A365D',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  highlight: {
    fontWeight: '700',
    color: '#DD6B20',
  },
  phraseBox: {
    backgroundColor: '#FFFAF0',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEEBC8',
    marginBottom: 18,
  },
  phraseCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C05621',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  phraseNative: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A202C',
    textAlign: 'center',
    marginBottom: 4,
  },
  phrasePhonetic: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#718096',
    textAlign: 'center',
    marginBottom: 4,
  },
  phraseEnglish: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 12,
  },
  ttsButton: {
    backgroundColor: '#ED8936',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  ttsButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dismissButton: {
    backgroundColor: '#3182CE',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  dismissButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

