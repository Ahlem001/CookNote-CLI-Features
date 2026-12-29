import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage } from './storage';
type Settings = { dark: boolean; simulate: boolean };
type State = { byUser: Record<string, Settings>; update(user: string, settings: Partial<Settings>): void };
export const defaults = { dark: false, simulate: false };
export const useSettingsStore = create<State>()(persist(set => ({
  byUser: {},
  update: (user, settings) => set(state => ({
    byUser: { ...state.byUser, [user]: { ...(state.byUser[user] ?? defaults), ...settings } },
  })),
}), { name: 'settings', storage: storage() }));
