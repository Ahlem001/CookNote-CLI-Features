import { ActivityIndicator, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import { RecipeCard } from '@/components/molecules';
import type { Recipe } from '@/types';
export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={{ gap: 5 }}><Text title>{title}</Text>{subtitle ? <Text muted>{subtitle}</Text> : null}</View>;
}
export function RecipeList({ recipes, open }: { recipes: Recipe[]; open: (id: string) => void }) {
  return recipes.length ? <View style={{ gap: 12 }}>{recipes.map(recipe =>
    <RecipeCard key={recipe.id} recipe={recipe} open={() => open(recipe.id)} />
  )}</View> : <Text muted>Aucune recette.</Text>;
}
export function RequestFeedback({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  if (loading) return <ActivityIndicator accessibilityLabel="Chargement" />;
  return error ? <View style={{ gap: 10 }}><Text danger>{error}</Text><Button label="Réessayer" onPress={retry} /></View> : null;
}
