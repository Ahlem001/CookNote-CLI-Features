import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomUUID } from 'react-native-quick-crypto';
import { storage } from './storage';
import { recipeRepository } from '@/repositories/recipeRepository';
import type { Category, Recipe, Status } from '@/types';
type State = { personal: Record<string, Recipe[]>; catalogue: Recipe[]; status: Status; error: string };
type Actions = {
  load(): Promise<void>; search(query: string): Promise<Recipe[]>; category(category: Category): Promise<Recipe[]>;
  random(exclude?: string): Promise<Recipe>; find(user: string, id: string): Promise<Recipe>;
  importMany(user: string, recipes: readonly Omit<Recipe, 'id'>[]): void;
  save(user: string, recipe: Omit<Recipe, 'id'>, id?: string): void; remove(user: string, id: string): void;
};
export function countVisibleFavorites(state: State, user: string, ids: readonly string[] | undefined): number {
  const own = state.personal[user];
  return [...new Set(ids)].filter(id => recipeRepository.hasId(id) || own?.some(recipe => recipe.id === id)).length;
}
export const useRecipesStore = create<State & Actions>()(persist((set, get) => ({
  personal: {}, catalogue: [], status: 'idle', error: '',
  async load() {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: '' });
    try { set({ catalogue: await recipeRepository.getAll(), status: 'success' }); }
    catch (error) { set({ status: 'error', error: error instanceof Error ? error.message : 'Chargement impossible' }); }
  },
  search: recipeRepository.search,
  category: recipeRepository.getByCategory,
  random: recipeRepository.getRandom,
  async find(user, id) {
    return get().personal[user]?.find(item => item.id === id) ?? await recipeRepository.getById(id);
  },
  importMany(user, recipes) {
    const imported = recipes.map(recipe => ({ ...recipe, id: randomUUID() }));
    set(state => ({ personal: { ...state.personal, [user]: [...(state.personal[user] ?? []), ...imported] } }));
  },
  save(user, recipe, id) {
    const item = { ...recipe, id: id ?? randomUUID() };
    set(state => {
      const previous = state.personal[user] ?? [];
      const next = previous.some(entry => entry.id === item.id)
        ? previous.map(entry => entry.id === item.id ? item : entry) : [...previous, item];
      return { personal: { ...state.personal, [user]: next } };
    });
  },
  remove(user, id) {
    set(state => ({ personal: { ...state.personal, [user]: (state.personal[user] ?? []).filter(item => item.id !== id) } }));
  },
}), { name: 'recipes', storage: storage(), partialize: ({ personal }) => ({ personal }) }));
