import React, { useRef } from 'react';
import { Animated, View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CATEGORY_CONFIG, type Expense } from '@/types/expense';
import { AppColors, Radius } from '@/constants/theme';

interface Props {
  expense: Expense;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatAmount(amount: number): string {
  return `₨ ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export default function ExpenseCard({ expense, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const config = CATEGORY_CONFIG[expense.category];

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      damping: 15,
      stiffness: 300,
    } as Animated.SpringAnimationConfig).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      damping: 15,
      stiffness: 300,
    } as Animated.SpringAnimationConfig).start();
  };

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <TouchableOpacity
        style={styles.touchable}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        {/* Category icon */}
        <View style={[styles.iconWrapper, { backgroundColor: config.bg }]}>
          <Ionicons name={config.icon as keyof typeof Ionicons.glyphMap} size={22} color={config.color} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {expense.title}
          </Text>
          <View style={styles.meta}>
            <View style={[styles.dot, { backgroundColor: config.color }]} />
            <Text style={styles.metaText}>{expense.category}</Text>
            <Text style={styles.bullet}> · </Text>
            <Text style={styles.metaText}>{formatDate(expense.date)}</Text>
          </View>
          {expense.notes ? (
            <Text style={styles.notes} numberOfLines={1}>
              {expense.notes}
            </Text>
          ) : null}
        </View>

        {/* Right side */}
        <View style={styles.right}>
          <Text style={[styles.amount, { color: config.color }]}>
            {formatAmount(expense.amount)}
          </Text>
          <View style={styles.chevron}>
            <Ionicons name="chevron-forward" size={14} color={AppColors.textMuted} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 3 },
    }),
  },
  touchable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: Radius.lg,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  metaText: {
    fontSize: 12,
    color: AppColors.textSecondary,
  },
  bullet: {
    color: AppColors.textMuted,
    fontSize: 12,
  },
  notes: {
    fontSize: 12,
    color: AppColors.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  right: {
    alignItems: 'flex-end',
    gap: 6,
  },
  amount: {
    fontSize: 15,
    fontWeight: '800',
  },
  chevron: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: AppColors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
