import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { LanguagePhrase } from '@local-connect/types';

interface LanguagePhraseCardProps {
  phrase: LanguagePhrase;
  primaryLanguageCode?: string;
  onPlayTTS: (text: string, languageCode?: string) => Promise<void>;
}

export const LanguagePhraseCard: React.FC<LanguagePhraseCardProps> = ({
  phrase,
  primaryLanguageCode,
  onPlayTTS,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async () => {
    setIsPlaying(true);
    try {
      await onPlayTTS(phrase.phraseLocalScript, primaryLanguageCode);
    } finally {
      setTimeout(() => setIsPlaying(false), 1500);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'GREETING':
        return '#3182CE';
      case 'GRATITUDE':
        return '#38A169';
      case 'COMMERCE':
        return '#DD6B20';
      case 'ASSISTANCE':
        return '#E53E3E';
      default:
        return '#718096';
    }
  };

  const catColor = getCategoryColor(phrase.category);

  return (
    <View style={styles.cardContainer}>
      <View style={styles.topRow}>
        <View style={[styles.categoryBadge, { backgroundColor: `${catColor}15` }]}>
          <Text style={[styles.categoryBadgeText, { color: catColor }]}>
            [{phrase.category}]
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.ttsButton, isPlaying && styles.ttsButtonActive]}
          onPress={handlePlay}
        >
          <Text style={[styles.ttsButtonText, isPlaying && styles.ttsButtonTextActive]}>
            {isPlaying ? '🔊 Playing...' : '🗣️ Listen TTS'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.nativeScript}>{phrase.phraseLocalScript}</Text>
      <Text style={styles.phoneticTranscription}>
        "{phrase.phoneticTranscription}"
      </Text>
      <Text style={styles.englishTranslation}>{phrase.phraseEnglish}</Text>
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
    borderColor: '#E2E8F0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  ttsButton: {
    backgroundColor: '#FEEBC8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  ttsButtonActive: {
    backgroundColor: '#DD6B20',
  },
  ttsButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C05621',
  },
  ttsButtonTextActive: {
    color: '#FFFFFF',
  },
  nativeScript: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 3,
  },
  phoneticTranscription: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#4A5568',
    marginBottom: 4,
  },
  englishTranslation: {
    fontSize: 13,
    color: '#718096',
    fontWeight: '500',
  },
});

