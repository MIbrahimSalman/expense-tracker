export type Category =
  | 'Food'
  | 'Transport'
  | 'Utilities'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
];

export interface CategoryConfig {
  color: string;
  icon: string;
  bg: string;
}

export const CATEGORY_CONFIG: Record<Category, CategoryConfig> = {
  Food:          { color: '#FF6B6B', icon: 'restaurant',          bg: 'rgba(255,107,107,0.15)' },
  Transport:     { color: '#4ECDC4', icon: 'car',                 bg: 'rgba(78,205,196,0.15)'  },
  Utilities:     { color: '#FFD166', icon: 'flash',               bg: 'rgba(255,209,102,0.15)' },
  Shopping:      { color: '#A29BFE', icon: 'bag-handle',          bg: 'rgba(162,155,254,0.15)' },
  Health:        { color: '#FF8FAB', icon: 'medkit',              bg: 'rgba(255,143,171,0.15)' },
  Entertainment: { color: '#74B9FF', icon: 'game-controller',     bg: 'rgba(116,185,255,0.15)' },
  Other:         { color: '#6D6D8E', icon: 'ellipsis-horizontal', bg: 'rgba(109,109,142,0.15)' },
};

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  /** ISO 8601 date: YYYY-MM-DD */
  date: string;
  notes?: string;
  /** ISO timestamp of when it was created */
  createdAt: string;
}
