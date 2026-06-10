import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { useExpenses } from '@/context/ExpensesContext';
import { CATEGORY_CONFIG, type Category } from '@/types/expense';
import { AppColors, Radius } from '@/constants/theme';
import FormInput from '@/components/FormInput';
import CategoryPicker from '@/components/CategoryPicker';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function toISODate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function toDisplayDate(d: Date): string {
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

interface Errors {
  title?: string;
  amount?: string;
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function AddScreen() {
  const insets = useSafeAreaInsets();
  const { addExpense } = useExpenses();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  // ── Validation ────────────────────────────────────────────────────────────

  const validate = (): boolean => {
    const e: Errors = {};
    if (!title.trim()) e.title = 'Title is required';
    const amt = parseFloat(amount);
    if (!amount.trim()) {
      e.amount = 'Amount is required';
    } else if (isNaN(amt) || amt <= 0) {
      e.amount = 'Enter a positive amount';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await addExpense({
        title: title.trim(),
        amount: parseFloat(amount),
        category,
        date: toISODate(date),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      // Reset form
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(new Date());
      setNotes('');
      setErrors({});
      router.push('/expenses');
    } catch {
      Alert.alert('Error', 'Failed to save expense. Please check your Firebase config.');
    } finally {
      setLoading(false);
    }
  };

  // ── Date picker ───────────────────────────────────────────────────────────

  const onDateChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) setDate(selected);
  };

  const catConfig = CATEGORY_CONFIG[category];

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={80}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Add Expense</Text>
          <Text style={styles.subheading}>Track your spending</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <FormInput
            id="expense-title"
            label="Title"
            placeholder="e.g. Dinner with friends"
            value={title}
            onChangeText={(t: string) => {
              setTitle(t);
              if (errors.title) setErrors(e => ({ ...e, title: undefined }));
            }}
            error={errors.title}
            leftIcon={<Ionicons name="pencil" size={18} color={AppColors.textMuted} />}
          />

          {/* Amount */}
          <FormInput
            id="expense-amount"
            label="Amount (₨)"
            placeholder="e.g. 2200"
            value={amount}
            onChangeText={(a: string) => {
              setAmount(a);
              if (errors.amount) setErrors(e => ({ ...e, amount: undefined }));
            }}
            keyboardType="decimal-pad"
            error={errors.amount}
            leftIcon={<Ionicons name="cash" size={18} color={AppColors.textMuted} />}
          />

          {/* Category */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>Category</Text>
            <TouchableOpacity
              id="expense-category"
              style={styles.selector}
              onPress={() => setShowCategoryPicker(true)}
              activeOpacity={0.7}
            >
              <View style={[styles.catIconWrap, { backgroundColor: catConfig.bg }]}>
                <Ionicons
                  name={catConfig.icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color={catConfig.color}
                />
              </View>
              <Text style={[styles.selectorText, { color: catConfig.color }]}>
                {category}
              </Text>
              <View style={{ marginLeft: 'auto' }}>
                <Ionicons name="chevron-down" size={18} color={AppColors.textMuted} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Date */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>Date</Text>
            <TouchableOpacity
              id="expense-date"
              style={styles.selector}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <View style={{ marginRight: 10 }}>
                <Ionicons
                  name="calendar"
                  size={18}
                  color={AppColors.textMuted}
                />
              </View>
              <Text style={styles.selectorText}>{toDisplayDate(date)}</Text>
              <View style={{ marginLeft: 'auto' }}>
                <Ionicons name="chevron-down" size={18} color={AppColors.textMuted} />
              </View>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()}
              themeVariant="dark"
            />
          )}
          {Platform.OS === 'ios' && showDatePicker && (
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          )}

          {/* Notes */}
          <FormInput
            id="expense-notes"
            label="Notes (optional)"
            placeholder="Any additional details..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            leftIcon={<Ionicons name="document-text" size={18} color={AppColors.textMuted} />}
            style={{ textAlignVertical: 'top', paddingTop: 10 }}
          />

          {/* Submit */}
          <TouchableOpacity
            id="expense-submit"
            style={[styles.submitBtn, loading && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <View style={{ marginRight: 8 }}>
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                </View>
                <Text style={styles.submitText}>Save Expense</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category picker modal */}
      <CategoryPicker
        visible={showCategoryPicker}
        selected={category}
        onSelect={setCategory}
        onClose={() => setShowCategoryPicker(false)}
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.bg },

  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: AppColors.textPrimary,
    letterSpacing: -0.5,
  },
  subheading: { fontSize: 14, color: AppColors.textSecondary, marginTop: 4 },

  form: { paddingHorizontal: 20, paddingBottom: 60 },

  fieldBlock: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 11,
  },
  catIconWrap: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectorText: { fontSize: 15, fontWeight: '600', color: AppColors.textPrimary },

  doneBtn: {
    alignSelf: 'flex-end',
    marginBottom: 8,
    paddingVertical: 6,
    paddingHorizontal: 18,
    backgroundColor: AppColors.accent,
    borderRadius: Radius.sm,
  },
  doneBtnText: { color: '#fff', fontWeight: '700' },

  submitBtn: {
    backgroundColor: AppColors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: AppColors.accent,
        shadowOpacity: 0.45,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 8 },
    }),
  },
  btnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
