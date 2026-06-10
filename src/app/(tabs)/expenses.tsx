import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useExpenses } from '@/context/ExpensesContext';
import { CATEGORIES, CATEGORY_CONFIG, type Category } from '@/types/expense';
import { AppColors, Radius } from '@/constants/theme';
import ExpenseCard from '@/components/ExpenseCard';
import EmptyState from '@/components/EmptyState';

type Filter = Category | 'All';

function formatTotal(amount: number): string {
  return `₨ ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export default function ExpensesScreen() {
  const { expenses, loading, error, refresh } = useExpenses();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [refreshing, setRefreshing] = useState(false);

  const total = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      const matchSearch =
        !search || e.title.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'All' || e.category === filter;
      return matchSearch && matchFilter;
    });
  }, [expenses, search, filter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={AppColors.accent} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Header ─────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.label}>Total Spent</Text>
          <Text style={styles.totalAmount}>{formatTotal(total)}</Text>
          <Text style={styles.count}>
            {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.headerBadge}>
          <Ionicons name="wallet" size={28} color={AppColors.accent} />
        </View>
      </View>

      {/* Error banner */}
      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="warning" size={14} color={AppColors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* ── Search ─────────────────────────────────────────────────── */}
      <View style={styles.searchRow}>
        <Ionicons name="search" size={17} color={AppColors.textMuted} style={styles.searchIcon} />
        <TextInput
          id="expense-search"
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor={AppColors.textMuted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          selectionColor={AppColors.accent}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={17} color={AppColors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Category filters ────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {(['All', ...CATEGORIES] as Filter[]).map(cat => {
          const isActive = filter === cat;
          const config = cat !== 'All' ? CATEGORY_CONFIG[cat] : null;
          return (
            <TouchableOpacity
              key={cat}
              id={`filter-${cat.toLowerCase()}`}
              style={[
                styles.chip,
                isActive && styles.chipActive,
                isActive && config
                  ? { backgroundColor: config.bg, borderColor: config.color }
                  : isActive
                  ? { backgroundColor: AppColors.accentGlow, borderColor: AppColors.accent }
                  : {},
              ]}
              onPress={() => setFilter(cat)}
              activeOpacity={0.7}
            >
              {config ? (
                <Ionicons
                  name={config.icon as keyof typeof Ionicons.glyphMap}
                  size={12}
                  color={isActive ? config.color : AppColors.textMuted}
                  style={{ marginRight: 4 }}
                />
              ) : null}
              <Text
                style={[
                  styles.chipText,
                  isActive && !config && { color: AppColors.accent },
                  isActive && config ? { color: config.color } : {},
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── List ───────────────────────────────────────────────────── */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={AppColors.accent}
            colors={[AppColors.accent]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title={
              search || filter !== 'All'
                ? 'No matching expenses'
                : 'No expenses yet'
            }
            subtitle={
              search || filter !== 'All'
                ? 'Try a different search or filter'
                : 'Tap the + button to record your first expense'
            }
          />
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 45).springify()}>
            <ExpenseCard
              expense={item}
              onPress={() => router.push(`/expense/${item.id}` as any)}
            />
          </Animated.View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.bg },
  center: { justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerLeft: {},
  label: { fontSize: 13, color: AppColors.textSecondary, fontWeight: '500', marginBottom: 4 },
  totalAmount: {
    fontSize: 34,
    fontWeight: '800',
    color: AppColors.textPrimary,
    letterSpacing: -1,
  },
  count: { fontSize: 12, color: AppColors.textMuted, marginTop: 3 },
  headerBadge: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: AppColors.accentGlow,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.accentBorder,
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.dangerBg,
    marginHorizontal: 20,
    borderRadius: Radius.md,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: AppColors.dangerBorder,
    gap: 6,
  },
  errorText: { color: AppColors.danger, fontSize: 12, flex: 1 },

  // Search
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: Radius.md,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 11 : 7,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: AppColors.textPrimary, fontSize: 15 },

  // Filters
  filtersRow: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  chipActive: {},
  chipText: {
    fontSize: 13,
    color: AppColors.textSecondary,
    fontWeight: '600',
  },

  // List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
    gap: 12,
  },
});
