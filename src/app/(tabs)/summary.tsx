import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart } from 'react-native-gifted-charts';

import { useExpenses } from '@/context/ExpensesContext';
import { CATEGORIES, CATEGORY_CONFIG, type Category } from '@/types/expense';
import { AppColors, Radius } from '@/constants/theme';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatAmount(n: number): string {
  return `₨ ${n.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function dayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function SummaryScreen() {
  const insets = useSafeAreaInsets();
  const { expenses, loading } = useExpenses();
  const { width } = useWindowDimensions();

  const total = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses],
  );

  // Category totals
  const byCategory = useMemo(() => {
    const acc: Partial<Record<Category, number>> = {};
    for (const e of expenses) {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    }
    return acc;
  }, [expenses]);

  // Pie chart data — only categories with spend > 0
  const pieData = useMemo(
    () =>
      CATEGORIES.filter(c => (byCategory[c] ?? 0) > 0).map(c => ({
        value: byCategory[c]!,
        color: CATEGORY_CONFIG[c].color,
        label: c,
      })),
    [byCategory],
  );

  // Bar chart — last 7 days
  const last7 = useMemo(() => getLast7Days(), []);
  const barData = useMemo(
    () =>
      last7.map(day => ({
        value: expenses
          .filter(e => e.date === day)
          .reduce((s, e) => s + e.amount, 0),
        label: dayLabel(day),
        frontColor: AppColors.accent,
        gradientColor: AppColors.accentLight,
      })),
    [expenses, last7],
  );
  const barMax = useMemo(
    () => Math.max(1, ...barData.map(b => b.value)),
    [barData],
  );

  // Categories with spend, sorted descending
  const activeCats = useMemo(
    () =>
      CATEGORIES.filter(c => (byCategory[c] ?? 0) > 0).sort(
        (a, b) => (byCategory[b] ?? 0) - (byCategory[a] ?? 0),
      ),
    [byCategory],
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={AppColors.accent} size="large" />
      </View>
    );
  }

  const chartWidth = width - 40;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.heading}>Summary</Text>
          <Text style={styles.subheading}>Your spending overview</Text>
        </View>

        {/* ── Total card ──────────────────────────────────────────── */}
        <View style={styles.totalCard}>
          <View style={styles.totalIcon}>
            <Ionicons name="stats-chart" size={26} color={AppColors.accent} />
          </View>
          <Text style={styles.totalLabel}>Total Spent</Text>
          <Text style={styles.totalAmount}>{formatAmount(total)}</Text>
          <Text style={styles.totalSub}>
            {expenses.length} expense{expenses.length !== 1 ? 's' : ''} recorded
          </Text>
        </View>

        {/* ── Pie chart ───────────────────────────────────────────── */}
        {pieData.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>By Category</Text>
            <View style={styles.card}>
              {/* Donut chart */}
              <View style={styles.pieWrap}>
                <PieChart
                  data={pieData}
                  donut
                  radius={100}
                  innerRadius={62}
                  innerCircleColor={AppColors.card}
                  strokeColor={AppColors.card}
                  strokeWidth={2}
                  centerLabelComponent={() => (
                    <View style={styles.pieCenterLabel}>
                      <Text style={styles.pieCenterSub}>Total</Text>
                      <Text style={styles.pieCenterAmount} numberOfLines={1}>
                        {formatAmount(total)}
                      </Text>
                    </View>
                  )}
                />
              </View>

              {/* Legend */}
              <View style={styles.legend}>
                {pieData.map(item => (
                  <View key={item.label} style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.legendCat}>{item.label}</Text>
                    <Text style={styles.legendAmt}>{formatAmount(item.value)}</Text>
                    <Text style={styles.legendPct}>
                      {total > 0 ? `${Math.round((item.value / total) * 100)}%` : '0%'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.card, styles.emptyCard]}>
            <Ionicons name="pie-chart-outline" size={44} color={AppColors.textMuted} />
            <Text style={styles.emptyText}>No category data yet</Text>
          </View>
        )}

        {/* ── Bar chart: last 7 days ───────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Last 7 Days</Text>
          <View style={styles.card}>
            <BarChart
              data={barData}
              barWidth={28}
              spacing={12}
              roundedTop
              hideRules
              xAxisThickness={0}
              yAxisThickness={0}
              yAxisTextStyle={{ color: AppColors.textMuted, fontSize: 10 } as object}
              xAxisLabelTextStyle={{ color: AppColors.textSecondary, fontSize: 11 } as object}
              noOfSections={4}
              maxValue={barMax * 1.25}
              width={chartWidth - 56}
              height={140}
              barBorderRadius={6}
            />
          </View>
        </View>

        {/* ── Breakdown list ──────────────────────────────────────── */}
        {activeCats.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Breakdown</Text>
            {activeCats.map(cat => {
              const amount = byCategory[cat] ?? 0;
              const pct = total > 0 ? amount / total : 0;
              const config = CATEGORY_CONFIG[cat];
              return (
                <View key={cat} style={styles.breakdownItem}>
                  <View style={[styles.breakdownIcon, { backgroundColor: config.bg }]}>
                    <Ionicons
                      name={config.icon as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={config.color}
                    />
                  </View>
                  <View style={styles.breakdownContent}>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownCat}>{cat}</Text>
                      <Text style={[styles.breakdownAmt, { color: config.color }]}>
                        {formatAmount(amount)}
                      </Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${Math.round(pct * 100)}%`, backgroundColor: config.color },
                        ]}
                      />
                    </View>
                    <Text style={styles.breakdownPct}>
                      {Math.round(pct * 100)}% of total
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.bg },
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingBottom: 100 },

  header: { paddingTop: 16, paddingBottom: 20 },
  heading: { fontSize: 28, fontWeight: '800', color: AppColors.textPrimary, letterSpacing: -0.5 },
  subheading: { fontSize: 14, color: AppColors.textSecondary, marginTop: 4 },

  // Total card
  totalCard: {
    backgroundColor: AppColors.card,
    borderRadius: Radius.xl,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  totalIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: AppColors.accentGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.accentBorder,
  },
  totalLabel: { fontSize: 13, color: AppColors.textSecondary, fontWeight: '600', marginBottom: 6 },
  totalAmount: { fontSize: 36, fontWeight: '800', color: AppColors.textPrimary, letterSpacing: -1 },
  totalSub: { fontSize: 12, color: AppColors.textMuted, marginTop: 4 },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: AppColors.textPrimary, marginBottom: 12 },
  card: {
    backgroundColor: AppColors.card,
    borderRadius: Radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  emptyCard: { alignItems: 'center', paddingVertical: 36, gap: 12 },
  emptyText: { color: AppColors.textMuted, fontSize: 14 },

  // Pie
  pieWrap: { alignItems: 'center', marginBottom: 20 },
  pieCenterLabel: { alignItems: 'center', paddingHorizontal: 8 },
  pieCenterSub: { fontSize: 11, color: AppColors.textSecondary },
  pieCenterAmount: { fontSize: 13, fontWeight: '800', color: AppColors.textPrimary },

  // Legend
  legend: { gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  legendCat: { flex: 1, color: AppColors.textSecondary, fontSize: 14 },
  legendAmt: { color: AppColors.textPrimary, fontSize: 14, fontWeight: '700', marginRight: 8 },
  legendPct: { color: AppColors.textMuted, fontSize: 12, width: 38, textAlign: 'right' },

  // Breakdown
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: AppColors.card,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  breakdownIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  breakdownContent: { flex: 1 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  breakdownCat: { fontSize: 14, fontWeight: '700', color: AppColors.textPrimary },
  breakdownAmt: { fontSize: 14, fontWeight: '800' },
  progressBg: { height: 5, backgroundColor: AppColors.border, borderRadius: 3, marginBottom: 6 },
  progressFill: { height: 5, borderRadius: 3 },
  breakdownPct: { fontSize: 11, color: AppColors.textMuted },
});
