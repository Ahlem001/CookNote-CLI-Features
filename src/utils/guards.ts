import { categories, difficulties, type Recipe } from '@/types';
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const positive = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value > 0;
const filled = (value: unknown) => typeof value === 'string' && !!value.trim();
export function isRecipe(value: unknown): value is Recipe {
  return record(value) && filled(value.id) && filled(value.title) && typeof value.image === 'string'
    && categories.some(category => category === value.category)
    && difficulties.some(difficulty => difficulty === value.difficulty)
    && positive(value.durationMin) && positive(value.servings)
    && Array.isArray(value.ingredients) && value.ingredients.length > 0
    && value.ingredients.every((item: unknown) => record(item) && filled(item.name) && positive(item.quantity) && filled(item.unit))
    && Array.isArray(value.steps) && value.steps.length > 0 && value.steps.every(filled);
}
