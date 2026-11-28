import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguagePhrase, Region } from '@local-connect/types';

interface MicroLanguageModalProps {
  visible: boolean;
  region: Region | null;
  phrases: LanguagePhrase[];
  onDismiss: () => void;
  onPlayTTS: (text: string, languageCode?: string) => Promise<void>;
}

const TOTAL_COUNTDOWN_SECONDS = 10;

export const MicroLanguageModal: React.FC<MicroLanguageModalProps> = ({
  visible,
  region,
  phrases,
  onDismiss,
  onPlayTTS,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(TOTAL_COUNTDOWN_SECONDS);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [speakingPhraseId, setSpeakingPhraseId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer with auto-dismiss
  useEffect(() => {
    if (!visible) {
      if (timerRef.current) clearInterval(timerRef.current);
      setSecondsRemaining(TOTAL_COUNTDOWN_SECONDS);
      return;
    }

    setSecondsRemaining(TOTAL_COUNTDOWN_SECONDS);
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    timerRef.current = interval;

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [visible]);

  const handleClose = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (dontShowAgain && region) {
      try {
        await AsyncStorage.setItem(
          `@local_connect/mute_modal_${region.id}`,
          'true'
        );
      } catch (e) {
        console.warn('[MicroLanguageModal] Failed to persist mute preference:', e);
      }
    }

    onDismiss();
  };

  const handleSpeak = async (phrase: LanguagePhrase) => {
    setSpeakingPhraseId(phrase.id);
    try {
      await onPlayTTS(phrase.phraseLocalScript, region?.primaryLanguageCode);
    } finally {
      setTimeout(() => setSpeakingPhraseId(null), 1400);
    }
  };

  const progressPercent = Math.max(
    0,
    Math.min(100, (secondsRemaining / TOTAL_COUNTDOWN_SECONDS) * 100)
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheetContainer}>
          {/* 10-Second Progress Indicator Bar */}
          <View style={styles.progressTrack}>
            <View
              style={[styles.progressBar, { width: `${progressPercent}%` }]}
            />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Text style={styles.regionBadge}>
                📍 New Linguistic Zone: {region?.name || 'Local Area'}
              </Text>
              <Text style={styles.timerBadge}>
                Auto-closing in {secondsRemaining}s
              </Text>
            </View>

            <Text style={styles.title}>
              Welcome to {region?.name || 'New Region'}! Speak like a local
            </Text>
            <Text style={styles.subtitle}>
              Domestic dialect:{' '}
              <Text style={styles.dialectHighlight}>
                {phrases[0]?.languageName || 'Regional Language'}
              </Text>
              . Tap any phrase to hear authentic pronunciation.
            </Text>
          </View>

          {/* List of 3-5 Micro-Phrases */}
          <ScrollView
            style={styles.phraseScrollList}
            contentContainerStyle={styles.phraseListContent}
            showsVerticalScrollIndicator={false}
          >
            {phrases.map((item) => {
              const isSpeaking = speakingPhraseId === item.id;
              return (
                <View key={item.id} style={styles.phraseCard}>
                  <View style={styles.phraseCardTop}>
                    <Text style={styles.phraseCategory}>
                      [{item.category}]
                    </Text>
                    <TouchableOpacity
                      style={[
                        styles.speakerButton,
                        isSpeaking && styles.speakerButtonActive,
                      ]}
                      onPress={() => handleSpeak(item)}
                    >
                      <Text
                        style={[
                          styles.speakerButtonText,
                          isSpeaking && styles.speakerButtonTextActive,
                        ]}
                      >
                        {isSpeaking ? '🔊 Speaking...' : '🗣️ Listen TTS'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.phraseScript}>
                    {item.phraseLocalScript}
                  </Text>
                  <Text style={styles.phrasePhonetic}>
                    "{item.phoneticTranscription}"
                  </Text>
                  <Text style={styles.phraseEnglish}>{item.phraseEnglish}</Text>
                </View>
              );
            })}
          </ScrollView>

          {/* Footer Controls */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setDontShowAgain(!dontShowAgain)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkboxBox,
                  dontShowAgain && styles.checkboxBoxChecked,
                ]}
              >
                {dontShowAgain && <Text style={styles.checkmarkText}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                Don't show again for {region?.name || 'this region'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dismissButton} onPress={handleClose}>
              <Text style={styles.dismissButtonText}>
                Got It! Explore {region?.name || 'Feed'} ➔
              </Text>
            </TouchableOpacity>
          </View>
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
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 24,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#EDF2F7',
    width: '100%',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#DD6B20',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  regionBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2B6CB0',
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timerBadge: {
    fontSize: 11,
    color: '#A0AEC0',
    fontWeight: '600',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 18,
  },
  dialectHighlight: {
    color: '#DD6B20',
    fontWeight: '700',
  },
  phraseScrollList: {
    paddingHorizontal: 20,
    maxHeight: 340,
  },
  phraseListContent: {
    paddingVertical: 12,
    gap: 10,
  },
  phraseCard: {
    backgroundColor: '#FFFAF0',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEEBC8',
  },
  phraseCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  phraseCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C05621',
    letterSpacing: 0.5,
  },
  speakerButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FBD38D',
  },
  speakerButtonActive: {
    backgroundColor: '#DD6B20',
    borderColor: '#DD6B20',
  },
  speakerButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DD6B20',
  },
  speakerButtonTextActive: {
    color: '#FFFFFF',
  },
  phraseScript: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 2,
  },
  phrasePhonetic: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#718096',
    marginBottom: 4,
  },
  phraseEnglish: {
    fontSize: 13,
    color: '#4A5568',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F7',
    gap: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxBoxChecked: {
    backgroundColor: '#2B6CB0',
    borderColor: '#2B6CB0',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  checkboxLabel: {
    fontSize: 12,
    color: '#718096',
    fontWeight: '500',
  },
  dismissButton: {
    backgroundColor: '#2B6CB0',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  dismissButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

