import type { Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';

const sharePrefix = 'cooknote://share/';
const maximumFileBytes = 1024 * 1024;

function recipeContent(recipe: Recipe): Omit<Recipe, 'id'> {
  return {
    title: recipe.title, category: recipe.category, difficulty: recipe.difficulty,
    durationMin: recipe.durationMin, servings: recipe.servings, image: '',
    ingredients: recipe.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
    steps: [...recipe.steps],
  };
}

function parseRecipe(value: unknown): Omit<Recipe, 'id'> {
  if (typeof value !== 'object' || value === null) throw new Error('Recette invalide.');
  const candidate = { ...value, id: 'import', image: '' };
  if (!isRecipe(candidate) || !Number.isInteger(candidate.servings) || candidate.servings > 8
    || !Number.isInteger(candidate.durationMin)) throw new Error('Recette invalide.');
  return recipeContent(candidate);
}

export function encodeRecipeFile(recipes: readonly Recipe[]) {
  return JSON.stringify({ version: 1, recipes: recipes.map(recipeContent) }, null, 2);
}

export function decodeRecipeFile(text: string) {
  if (text.length > maximumFileBytes) throw new Error('Fichier JSON trop volumineux.');
  const document: unknown = JSON.parse(text);
  if (typeof document !== 'object' || document === null || !('version' in document) || document.version !== 1
    || !('recipes' in document) || !Array.isArray(document.recipes) || !document.recipes.length || document.recipes.length > 100) {
    throw new Error('Fichier CookNote invalide. Choisissez un export de recettes CookNote.');
  }
  return document.recipes.map(parseRecipe);
}

export function encodeRecipeQr(recipe: Recipe) {
  const data = sharePrefix + JSON.stringify(recipeContent(recipe));
  const bytes = encodeURIComponent(data).replace(/%[0-9a-f]{2}/gi, 'X').length;
  if (bytes > 1800) throw new Error('Cette recette est trop longue pour un QR. Utilisez l’export JSON.');
  return data;
}

export function decodeRecipeQr(text: string): Omit<Recipe, 'id'> | undefined {
  if (!text.startsWith(sharePrefix)) return undefined;
  if (text.length > 1800) throw new Error('La recette du QR est trop longue.');
  return parseRecipe(JSON.parse(text.slice(sharePrefix.length)));
}

