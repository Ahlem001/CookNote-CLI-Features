import { groupShopping } from '../src/utils/groupShopping.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatDuration } from '../src/utils/formatDuration.ts';
import { scaleQuantity } from '../src/utils/scaleQuantity.ts';
import { validDate, validEmail } from '../src/utils/validators.ts';

test('les quantités suivent le nombre de portions et sont arrondies', () => {
  assert.equal(scaleQuantity(200, 2, 4), 400);
  assert.equal(scaleQuantity(1, 3, 1), 0.33);
  assert.equal(scaleQuantity(15, 2, 1), 7.5);
});

test('les durées longues affichent les heures et les minutes restantes', () => {
  assert.equal(formatDuration(35), '35 min');
  assert.equal(formatDuration(60), '1 h');
  assert.equal(formatDuration(65), '1 h 05 min');
  assert.equal(formatDuration(120), '2 h');
  assert.equal(formatDuration(360), '6 h');
});

test('les dates impossibles et les emails invalides sont refusés', () => {
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(validDate('2025-02-29'), false);
  assert.equal(validDate('2026-12-01'), true);
  assert.equal(validEmail(' Etudiante@example.org '), true);
  assert.equal(validEmail('@example.org'), false);
});

test('le catalogue couvre cinq catégories et possède des identifiants uniques', () => {
  const recipes = JSON.parse(readFileSync(new URL('../assets/data/recipes.json', import.meta.url), 'utf8'));
  assert.equal(recipes.length, 27);
  assert.equal(recipes.filter(recipe => recipe.difficulty === 'facile').length, 12);
  assert.equal(recipes.filter(recipe => recipe.difficulty === 'moyenne').length, 9);
  assert.equal(recipes.filter(recipe => recipe.difficulty === 'difficile').length, 6);
  for (const retired of ['r-004', 'r-005', 'r-007', 'r-008', 'r-009', 'r-019', 'r-023']) {
    assert.ok(!recipes.some(recipe => recipe.id === retired));
  }
  assert.equal(new Set(recipes.map(recipe => recipe.category)).size, 5);
  assert.equal(new Set(recipes.map(recipe => recipe.id)).size, recipes.length);
  assert.ok(recipes.some(recipe => recipe.id === 'r-001'));
  for (const recipe of recipes) {
    assert.ok(recipe.title && recipe.durationMin > 0 && recipe.servings > 0);
    assert.equal(recipe.image, recipe.id);
    const photo = readFileSync(new URL('../assets/recipes/' + recipe.image + '.jpg', import.meta.url));
    assert.ok(photo.length > 10000 && photo[0] === 0xff && photo[1] === 0xd8);
    assert.ok(recipe.ingredients.length && recipe.ingredients.every(item => item.name && item.quantity > 0 && item.unit));
    assert.ok(recipe.steps.length && recipe.steps.every(step => step.trim()));
  }
});


test('la fusion de courses conserve les unités et les références de chaque article', () => {
  const a = { id: '1', recipeId: 'r1', recipeTitle: 'Soupe', name: 'Tomate', quantity: 100, unit: 'g', checked: true };
  const b = { ...a, id: '2', recipeId: 'r2', name: ' TOMATE ', quantity: 200, unit: 'G', checked: false };
  const c = { ...a, id: '3', quantity: 2, unit: 'pièces' };
  const groups = groupShopping([a, b, c]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].quantity, 300);
  assert.equal(groups[0].checked, false);
  assert.deepEqual(groups[0].memberIds, ['1', '2']);
  assert.equal(groups[1].quantity, 2);
  assert.equal(a.quantity, 100);
});
