import { useCallback, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input } from '@/components/atoms';
import { RecipeCard, SearchBar } from '@/components/molecules';
import { Header, RecipeList, RequestFeedback } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useRequest } from '@/hooks/useRequest';
import { categories, difficulties, type Difficulty } from '@/types';
import type { DiscoverParams } from '@/navigation/types';
export function Discover({ navigation }: NativeStackScreenProps<DiscoverParams, 'Accueil'>) {
  const [query, setQuery] = useState('');
  const [max, setMax] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>();
  const [excluded, setExcluded] = useState<string>();
  const random = useRecipesStore(state => state.random);
  const search = useRecipesStore(state => state.search);
  const daily = useRequest(useCallback(() => random(excluded), [random, excluded]));
  const results = useRequest(useCallback(() => search(query), [query, search]), 400);
  const filtered = useMemo(() => (results.value ?? []).filter(recipe =>
    (!difficulty || recipe.difficulty === difficulty) && (!max || recipe.durationMin <= Number(max))
  ).sort((a,b) => a.title.localeCompare(b.title)), [results.value, difficulty, max]);
  const open = (id: string) => navigation.navigate('Recette', { id });
  const dailyRecipe = daily.value;
  const showResults = !!(query.trim() || max || difficulty);
  return <AppLayout scroll={false}><FlatList
    data={showResults ? [] : categories}
    numColumns={2}
    keyExtractor={item => item}
    contentContainerStyle={{ padding: 18, gap: 10 }}
    columnWrapperStyle={{ gap: 10 }}
    keyboardShouldPersistTaps="handled"
    ListHeaderComponent={<View style={{ gap: 12 }}>
      <Header title="À table !" subtitle="Que cuisine-t-on aujourd’hui ?" />
      <SearchBar value={query} change={setQuery} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {difficulties.map(value => <Button key={value} label={value} secondary={value !== difficulty} onPress={() => setDifficulty(value === difficulty ? undefined : value)} />)}
      </View>
      <Input value={max} onChangeText={text => setMax(text.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="Durée maximum (minutes)" />
      {showResults ? <>
        <Header title="Résultats" />
        <RequestFeedback {...results} />
        {!results.loading && !results.error && <RecipeList recipes={filtered} open={open} />}
      </> : <>
        <Header title="Recette du jour" />
        <RequestFeedback {...daily} />
        {!daily.loading && dailyRecipe && <RecipeCard recipe={dailyRecipe} open={() => open(dailyRecipe.id)} />}
        <Button label="Tirer une autre recette" disabled={!daily.value || daily.loading} secondary onPress={() => setExcluded(daily.value?.id)} />
        <Header title="Catégories" />
      </>}
    </View>}
    renderItem={({ item }) => <View style={{ flex: 1 }}><Button label={item} secondary onPress={() => navigation.navigate('Categorie', { category: item })} /></View>}
  /></AppLayout>;
}
export function CategoryScreen({ route, navigation }: NativeStackScreenProps<DiscoverParams, 'Categorie'>) {
  const { category } = route.params;
  const load = useRecipesStore(state => state.category);
  const result = useRequest(useCallback(() => load(category), [category, load]));
  return <AppLayout><Header title={category} /><RequestFeedback {...result} />
    {!result.loading && !result.error && <RecipeList recipes={result.value ?? []} open={id => navigation.navigate('Recette', { id })} />}
  </AppLayout>;
}
