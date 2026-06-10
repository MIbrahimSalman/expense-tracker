import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import type { Expense } from '../types/expense';
import {
  addExpense as addSvc,
  deleteExpense as deleteSvc,
  getExpenses,
  updateExpense as updateSvc,
} from '../lib/expensesService';

// ─── State & Actions ──────────────────────────────────────────────────────────

interface State {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
}

type Action =
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string };

const sortExpenses = (arr: Expense[]): Expense[] =>
  [...arr].sort((a, b) =>
    b.date !== a.date
      ? b.date.localeCompare(a.date)
      : b.createdAt.localeCompare(a.createdAt),
  );

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_EXPENSES':
      return { ...state, expenses: sortExpenses(action.payload), loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'ADD_EXPENSE':
      return { ...state, expenses: sortExpenses([action.payload, ...state.expenses]) };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: sortExpenses(
          state.expenses.map(e => (e.id === action.payload.id ? action.payload : e)),
        ),
      };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface ContextValue {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  updateExpense: (id: string, data: Partial<Omit<Expense, 'id'>>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}

const ExpensesContext = createContext<ContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function ExpensesProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    expenses: [],
    loading: true,
    error: null,
  });

  const refresh = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const data = await getExpenses();
      dispatch({ type: 'SET_EXPENSES', payload: data });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load expenses. Check your Firebase config.' });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addExpense = useCallback(async (data: Omit<Expense, 'id' | 'createdAt'>) => {
    const full: Omit<Expense, 'id'> = { ...data, createdAt: new Date().toISOString() };
    const id = await addSvc(full);
    dispatch({ type: 'ADD_EXPENSE', payload: { id, ...full } });
  }, []);

  const updateExpense = useCallback(
    async (id: string, data: Partial<Omit<Expense, 'id'>>) => {
      await updateSvc(id, data);
      const existing = state.expenses.find(e => e.id === id);
      if (existing) {
        dispatch({ type: 'UPDATE_EXPENSE', payload: { ...existing, ...data } });
      }
    },
    [state.expenses],
  );

  const deleteExpense = useCallback(async (id: string) => {
    await deleteSvc(id);
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  }, []);

  return (
    <ExpensesContext.Provider
      value={{
        expenses: state.expenses,
        loading: state.loading,
        error: state.error,
        refresh,
        addExpense,
        updateExpense,
        deleteExpense,
      }}
    >
      {children}
    </ExpensesContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useExpenses(): ContextValue {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error('useExpenses must be used within <ExpensesProvider>');
  return ctx;
}
