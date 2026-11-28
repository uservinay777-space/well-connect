import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface CreateGroupTripModalProps {
  visible: boolean;
  regionName: string;
  onClose: () => void;
  onSubmit: (
    title: string,
    description: string,
    targetMonth: string,
    targetGroupSize: number,
    minQuorum: number
  ) => Promise<void>;
}

const MONTH_CHOICES = [
  { label: 'Nov 2026', value: '2026-11-01T00:00:00.000Z' },
  { label: 'Dec 2026', value: '2026-12-01T00:00:00.000Z' },
  { label: 'Jan 2027', value: '2027-01-01T00:00:00.000Z' },
  { label: 'Feb 2027', value: '2027-02-01T00:00:00.000Z' },
];

export const CreateGroupTripModal: React.FC<CreateGroupTripModalProps> = ({
  visible,
  regionName,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetMonth, setTargetMonth] = useState(MONTH_CHOICES[1].value);
  const [minQuorum, setMinQuorum] = useState(8);
  const [targetGroupSize, setTargetGroupSize] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setValidationError('Please enter a trip title.');
      return;
    }
    setValidationError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(
        title.trim(),
        description.trim(),
        targetMonth,
        targetGroupSize,
        minQuorum
      );
      setTitle('');
      setDescription('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.sheetContainer}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.eyebrow}>PROPOSE A TRIP</Text>
              <Text style={styles.title}>Start a Group in {regionName}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {validationError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {validationError}</Text>
            </View>
          )}

          <Text style={styles.label}>Trip Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Winter Cafe & Mountain Workation"
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>Description & Itinerary Ideas</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="What will the group explore? (Heritage walks, local food, non-tourist spots...)"
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.label}>Target Travel Month</Text>
          <View style={styles.monthChipsRow}>
            {MONTH_CHOICES.map((m) => {
              const isSelected = targetMonth === m.value;
              return (
                <TouchableOpacity
                  key={m.value}
                  style={[
                    styles.monthChip,
                    isSelected && styles.monthChipSelected,
                  ]}
                  onPress={() => setTargetMonth(m.value)}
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

          <View style={styles.quorumRow}>
            <View style={styles.quorumCol}>
              <Text style={styles.label}>Min Quorum</Text>
              <Text style={styles.subLabel}>Unlocks Hotel Rate</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setMinQuorum(Math.max(6, minQuorum - 1))}
                >
                  <Text style={styles.counterBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{minQuorum}</Text>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setMinQuorum(minQuorum + 1)}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.quorumCol}>
              <Text style={styles.label}>Max Target Size</Text>
              <Text style={styles.subLabel}>Max Travelers</Text>
              <View style={styles.counterRow}>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() =>
                    setTargetGroupSize(Math.max(minQuorum, targetGroupSize - 1))
                  }
                >
                  <Text style={styles.counterBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.counterValue}>{targetGroupSize}</Text>
                <TouchableOpacity
                  style={styles.counterBtn}
                  onPress={() => setTargetGroupSize(targetGroupSize + 1)}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>
                🚀 Propose Group & Invite Travelers
              </Text>
            )}
          </TouchableOpacity>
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
    maxHeight: '90%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 6,
  },
  closeBtnText: {
    fontSize: 18,
    color: '#94A3B8',
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12,
    color: '#B91C1C',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  subLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
    marginBottom: 12,
  },
  textArea: {
    height: 64,
    textAlignVertical: 'top',
  },
  monthChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  monthChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  monthChipSelected: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  monthChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  monthChipTextSelected: {
    color: '#FFFFFF',
  },
  quorumRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  quorumCol: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 4,
  },
  counterBtn: {
    width: 28,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  counterValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

