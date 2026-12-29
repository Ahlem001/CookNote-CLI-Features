import { formatDuration } from '@/utils/formatDuration';
import { Image, Pressable, View } from 'react-native';
import { Badge, Button, Input, Text } from '@/components/atoms';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { catalogImages } from './catalogImages';
export function RecipeImage({ image }: { image: string }) {
  const bundled = catalogImages[image];
  if (!image) return null;
  return <Image source={bundled ?? { uri: image }} style={{ width: '100%', height: 170, borderRadius: 14 }} resizeMode="cover" />;
}
export function RecipeCard({ recipe, open }: { recipe: Recipe; open: () => void }) {
  const theme = useTheme();
  return <Pressable accessibilityRole="button" onPress={open} style={{ backgroundColor: theme.card, padding: 10, gap: 8, borderRadius: 18 }}>
    <RecipeImage image={recipe.image} />
    <Text>{recipe.title}</Text><Badge>{formatDuration(recipe.durationMin)} · {recipe.difficulty}</Badge>
  </Pressable>;
}
export function SearchBar({ value, change }: { value: string; change: (value: string) => void }) {
  return <Input placeholder="Rechercher un titre ou un ingrédient" value={value} onChangeText={change} returnKeyType="search" />;
}
export function RatingStars({ rating, change }: { rating: number; change: (rating: number) => void }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{[1, 2, 3, 4, 5].map(value =>
    <Button key={value} label={String(value) + (value <= rating ? ' ★' : ' ☆')} secondary={value !== rating} onPress={() => change(value)} />
  )}</View>;
}
