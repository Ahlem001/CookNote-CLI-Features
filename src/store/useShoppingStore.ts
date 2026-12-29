import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomUUID } from 'react-native-quick-crypto';
import { storage } from './storage';
import type { Recipe, ShoppingItem } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
type State = { byUser: Record<string, ShoppingItem[]> };
type Actions = {
  add(user: string, recipe: Recipe, servings: number): void;
  toggle(user: string, id: string): void; setChecked(user: string, ids: readonly string[], checked: boolean): void; removeChecked(user: string): void; clear(user: string): void;
};
export const purchasedCount = (state: State, user: string) => state.byUser[user]?.reduce((sum, item) => sum + Number(item.checked), 0) ?? 0;
export const useShoppingStore = create<State & Actions>()(persist(set => {
  function change(user: string, update: (items: ShoppingItem[]) => ShoppingItem[]) {
    set(state => ({ byUser: { ...state.byUser, [user]: update(state.byUser[user] ?? []) } }));
  }
  return {
    byUser: {},
    add: (user, recipe, servings) => change(user, items => [...items, ...recipe.ingredients.map(ingredient => ({
      ...ingredient, id: randomUUID(), recipeId: recipe.id, recipeTitle: recipe.title, checked: false,
      quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
    }))]),
    toggle: (user, id) => change(user, items => items.map(item => item.id === id ? { ...item, checked: !item.checked } : item)),
    setChecked: (user, ids, checked) => change(user, items => items.map(item => ids.includes(item.id) ? { ...item, checked } : item)),
    removeChecked: user => change(user, items => items.filter(item => !item.checked)),
    clear: user => change(user, () => []),
  };
}, { name: 'shopping', storage: storage() }));
