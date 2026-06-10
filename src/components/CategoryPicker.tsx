import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CATEGORIES, CATEGORY_CONFIG, type Category } from '@/types/expense';
import { AppColors, Radius } from '@/constants/theme';

interface Props {
  visible: boolean;
  selected: Category;
  onSelect: (cat: Category) => void;
  onClose: () => void;
}

export default function CategoryPicker({
  visible,
  selected,
  onSelect,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* Bottom sheet */}
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Select Category</Text>

        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {CATEGORIES.map(cat => {
            const config = CATEGORY_CONFIG[cat];
            const isSelected = cat === selected;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.item,
                  isSelected && {
                    borderColor: config.color,
                    backgroundColor: config.bg,
                  },
                ]}
                onPress={() => {
                  onSelect(cat);
                  onClose();
                }}
                activeOpacity={0.7}
              >
                {/* Check badge */}
                {isSelected && (
                  <View style={[styles.checkBadge, { backgroundColor: config.color }]}>
                    <Ionicons name="checkmark" size={10} color="#fff" />
                  </View>
                )}

                {/* Icon */}
                <View style={[styles.iconWrap, { backgroundColor: config.bg }]}>
                  <Ionicons
                    name={config.icon as keyof typeof Ionicons.glyphMap}
                    size={24}
                    color={config.color}
                  />
                </View>

                {/* Label */}
                <Text
                  style={[
                    styles.label,
                    isSelected && { color: config.color, fontWeight: '700' },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  sheet: {
    backgroundColor: AppColors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: Platform.OS === 'ios' ? 44 : 28,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '72%',
    borderTopWidth: 1,
    borderColor: AppColors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: AppColors.textMuted,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: AppColors.textPrimary,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 8,
  },
  item: {
    width: '30%',
    aspectRatio: 0.9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.card,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    padding: 10,
    position: 'relative',
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textSecondary,
    textAlign: 'center',
  },
});
