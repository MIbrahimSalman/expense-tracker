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
import { Stack, router, useLocalSearchParams } from 'expo-router';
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

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { expenses, updateExpense, deleteExpense } = useExpenses();

  const expense = expenses.find(e => e.id === id);

  // Initialize form state directly — expenses are already loaded when user navigates here
  const [title, setTitle] = useState(expense?.title ?? '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState<Category>(expense?.category ?? 'Food');
  const [date, setDate] = useState(
    expense ? new Date(expense.date + 'T00:00:00') : new Date(),
  );
  const [notes, setNotes] = useState(expense?.notes ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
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

  // ── Update ────────────────────────────────────────────────────────────────

  const handleUpdate = async () => {
    if (!validate() || !id) return;
    setLoading(true);
    try {
      await updateExpense(id, {
        title: title.trim(),
        amount: parseFloat(amount),
        category,
        date: toISODate(date),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      router.back();
    } catch {
      Alert.alert('Error', 'Failed to update expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────

  const confirmDelete = () => {
    Alert.alert(
      'Delete Expense',
      `Delete "${expense?.title ?? 'this expense'}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            setDeleting(true);
            try {
              await deleteExpense(id);
              router.back();
            } catch {
              Alert.alert('Error', 'Failed to delete expense.');
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  // ── Date picker ───────────────────────────────────────────────────────────

  const onDateChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selected) setDate(selected);
  };

  // ─────────────────────────────────────────────────────────────────────────

  if (!expense) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.notFoundText}>Expense not found.</Text>
      </View>
    );
  }

  const catConfig = CATEGORY_CONFIG[category];

  return (
    <View style={styles.container}>
      {/* Dynamic header with delete button */}
      <Stack.Screen
        options={{
          title: 'Edit Expense',
          headerRight: () => (
            <TouchableOpacity
              id="delete-header-btn"
              onPress={confirmDelete}
              disabled={deleting}
              style={{ padding: 4 }}
            >
              {deleting ? (
                <ActivityIndicator color={AppColors.danger} size="small" />
              ) : (
                <Ionicons name="trash-outline" size={22} color={AppColors.danger} />
              )}
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <FormInput
            id="edit-title"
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
            id="edit-amount"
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
              id="edit-category"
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
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={AppColors.textMuted}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Date */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>Date</Text>
            <TouchableOpacity
              id="edit-date"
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
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={AppColors.textMuted}
                />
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
            id="edit-notes"
            label="Notes (optional)"
            placeholder="Any additional details..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            leftIcon={<Ionicons name="document-text" size={18} color={AppColors.textMuted} />}
            style={{ textAlignVertical: 'top', paddingTop: 10 }}
          />

          {/* Update */}
          <TouchableOpacity
            id="update-expense-btn"
            style={[styles.updateBtn, loading && styles.btnDisabled]}
            onPress={handleUpdate}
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
                <Text style={styles.updateText}>Update Expense</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity
            id="delete-expense-btn"
            style={[styles.deleteBtn, deleting && styles.btnDisabled]}
            onPress={confirmDelete}
            disabled={deleting}
            activeOpacity={0.8}
          >
            {deleting ? (
              <ActivityIndicator color={AppColors.danger} />
            ) : (
              <>
                <View style={{ marginRight: 8 }}>
                  <Ionicons name="trash" size={18} color={AppColors.danger} />
                </View>
                <Text style={styles.deleteText}>Delete Expense</Text>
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
  center: { justifyContent: 'center', alignItems: 'center' },
  notFoundText: { color: AppColors.textSecondary, fontSize: 16 },

  form: { padding: 20, paddingBottom: 60 },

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

  updateBtn: {
    backgroundColor: AppColors.accent,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: AppColors.accent,
        shadowOpacity: 0.4,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 5 },
      },
      android: { elevation: 6 },
    }),
  },
  updateText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  deleteBtn: {
    backgroundColor: AppColors.dangerBg,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.dangerBorder,
  },
  deleteText: { color: AppColors.danger, fontSize: 16, fontWeight: '700' },

  btnDisabled: { opacity: 0.6 },
});
