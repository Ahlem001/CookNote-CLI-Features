import raw from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';
export class RecipeNotFoundError extends Error {
  constructor(id: string) { super('Recette inconnue : ' + id); this.name = 'RecipeNotFoundError'; }
}
let simulateErrors = false;
let count = 0;
export function setSimulation(value: boolean) { simulateErrors = value; count = 0; }
let validatedCatalogue: Recipe[] | undefined;
function getCatalogue(): Recipe[] {
  if (validatedCatalogue) return validatedCatalogue;
  const catalogue: unknown = raw;
  if (!Array.isArray(catalogue) || !catalogue.every(isRecipe)) throw new Error('Catalogue invalide');
  validatedCatalogue = catalogue;
  return catalogue;
}
async function read(): Promise<Recipe[]> {
  const fail = simulateErrors && ++count % 3 === 0;
  await new Promise<void>(resolve => setTimeout(resolve, 300 + Math.floor(Math.random() * 501)));
  if (fail) throw new Error('Erreur simulée. Vous pouvez réessayer.');
  return getCatalogue();
}
const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export const recipeRepository = {
  getAll: read,
  hasId(id: string) { return getCatalogue().some(recipe => recipe.id === id); },
  async getById(id: string) {
    const recipe = (await read()).find(item => item.id === id);
    if (!recipe) throw new RecipeNotFoundError(id);
    return recipe;
  },
  async getByCategory(category: Category) { return (await read()).filter(recipe => recipe.category === category); },
  async search(query: string) {
    const term = normalize(query);
    return (await read()).filter(recipe => [recipe.title, ...recipe.ingredients.map(item => item.name)].some(value => normalize(value).includes(term)));
  },
  async getRandom(exclude?: string) {
    const recipes = (await read()).filter(recipe => recipe.id !== exclude);
    const recipe = recipes[Math.floor(Math.random() * recipes.length)];
    if (!recipe) throw new Error('Catalogue vide');
    return recipe;
  },
};

