import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomUUID } from 'react-native-quick-crypto';
import { storage } from './storage';
import type { JournalEntry } from '@/types';
type State = { byUser: Record<string, JournalEntry[]> };
type Actions = { add(user: string, entry: Omit<JournalEntry, 'id'>): void };
export const averageRating = (state: State, user: string) => {
  const entries = state.byUser[user];
  return entries?.length ? entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length : 0;
};
export const useJournalStore = create<State & Actions>()(persist(set => ({
  byUser: {},
  add(user, entry) {
    set(state => ({ byUser: { ...state.byUser, [user]: [{ ...entry, id: randomUUID() }, ...(state.byUser[user] ?? [])] } }));
  },
}), { name: 'journal', storage: storage() }));
