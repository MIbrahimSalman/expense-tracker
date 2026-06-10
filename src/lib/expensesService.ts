import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import type { Expense } from '../types/expense';

const COL = 'expenses';

/** Add a new expense document. Returns the new Firestore document ID. */
export async function addExpense(expense: Omit<Expense, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), expense);
  return ref.id;
}

/** Fetch all expenses and sort by date desc, then createdAt desc (client-side). */
export async function getExpenses(): Promise<Expense[]> {
  const snap = await getDocs(collection(db, COL));
  const expenses = snap.docs.map(d => ({ id: d.id, ...d.data() } as Expense));
  return expenses.sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/** Update fields on an existing expense document. */
export async function updateExpense(
  id: string,
  data: Partial<Omit<Expense, 'id'>>,
): Promise<void> {
  await updateDoc(doc(db, COL, id), data as Record<string, unknown>);
}

/** Permanently delete an expense document. */
export async function deleteExpense(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
