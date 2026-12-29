import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage } from './storage';
type State = { byUser: Record<string, string[]> };
type Actions = { toggle(user: string, id: string): void; remove(user: string, id: string): void };
export const useFavoritesStore = create<State & Actions>()(persist(set => ({
  byUser: {},
  toggle(user, id) {
    set(state => {
      const current = state.byUser[user] ?? [];
      return { byUser: { ...state.byUser, [user]: current.includes(id) ? current.filter(item => item !== id) : [...current, id] } };
    });
  },
  remove(user, id) {
    set(state => ({ byUser: { ...state.byUser, [user]: (state.byUser[user] ?? []).filter(item => item !== id) } }));
  },
}), { name: 'favorites', storage: storage() }));
