import { exportRecipeFile, importRecipeFile, isTransferCancellation } from '@/repositories/recipeTransfer';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Input, Text } from '@/components/atoms';
import { Header, RecipeList, RequestFeedback } from '@/components/organisms';
import { MediaPicker } from '@/components/organisms/MediaPicker';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserId } from '@/hooks/useUserId';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { categories, difficulties, type Category, type Difficulty, type Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';
import type { PersonalParams } from '@/navigation/types';

export function Personal({ navigation }: NativeStackScreenProps<PersonalParams, 'Collection'>) {
  const user = useUserId();
  const [own, setOwn] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const importMany = useRecipesStore(state => state.importMany);
  const favoriteIds = useFavoritesStore(state => state.byUser[user]);
  const { personal, catalogue, status, error, load } = useRecipesStore(useShallow(state => ({
    personal: state.personal[user], catalogue: state.catalogue, status: state.status, error: state.error, load: state.load,
  })));
  useEffect(() => { if (status === 'idle') void load(); }, [load, status]);
  const recipes = own ? personal ?? [] : [...catalogue, ...(personal ?? [])].filter(item => favoriteIds?.includes(item.id));
  async function transfer(importing: boolean) {
    setTransferring(true);
    try {
      if (importing) {
        const imported = await importRecipeFile();
        importMany(user, imported);
        setOwn(true);
        Alert.alert('Import terminé', imported.length + ' recette(s) ajoutée(s).');
      } else {
        await exportRecipeFile(personal ?? []);
        Alert.alert('Export terminé', 'Le fichier JSON a été enregistré.');
      }
    } catch (failure) {
      if (!isTransferCancellation(failure)) Alert.alert('Transfert impossible', failure instanceof Error ? failure.message : 'Opération impossible.');
    } finally { setTransferring(false); }
  }
  return <AppLayout>
    <Header title="Ma collection" />
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button label="Favoris" secondary={own} onPress={() => setOwn(false)} />
      <Button label="Créées par moi" secondary={!own} onPress={() => setOwn(true)} />
    </View>
    <Button label="Créer une recette" onPress={() => navigation.navigate('Formulaire')} />
    {own && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Button label="Importer JSON" secondary disabled={transferring} onPress={() => void transfer(true)} />
      <Button label="Exporter JSON" secondary disabled={transferring || !personal?.length} onPress={() => void transfer(false)} />
    </View>}
    {!own && <RequestFeedback loading={status === 'loading'} error={error} retry={() => void load()} />}
    {(own || status === 'success') && <RecipeList recipes={recipes} open={id => navigation.navigate('Recette', { id })} />}
  </AppLayout>;
}
type IngredientDraft = { name: string; quantity: string; unit: string };
const blankIngredient = (): IngredientDraft => ({ name: '', quantity: '', unit: '' });
export function RecipeForm({ route, navigation }: NativeStackScreenProps<PersonalParams, 'Formulaire'>) {
  const user = useUserId();
  const id = route.params?.id;
  const original = useRecipesStore(state => state.personal[user]?.find(recipe => recipe.id === id));
  const save = useRecipesStore(state => state.save);
  const remove = useRecipesStore(state => state.remove);
  const unfavorite = useFavoritesStore(state => state.remove);
  const [title, setTitle] = useState(original?.title ?? '');
  const [category, setCategory] = useState<Category>(original?.category ?? 'plat');
  const [difficulty, setDifficulty] = useState<Difficulty>(original?.difficulty ?? 'facile');
  const [duration, setDuration] = useState(String(original?.durationMin ?? ''));
  const [servings, setServings] = useState(String(original?.servings ?? 2));
  const [image, setImage] = useState(original?.image ?? '');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(original?.ingredients.map(item => ({ ...item, quantity: String(item.quantity) })) ?? [blankIngredient()]);
  const [steps, setSteps] = useState(original?.steps ?? ['']);
  const [error, setError] = useState('');
  function updateIngredient(index: number, property: keyof IngredientDraft, value: string) {
    setIngredients(current => current.map((item, position) => position === index ? { ...item, [property]: value } : item));
  }
  function submit() {
    const recipe: Omit<Recipe, 'id'> = {
      title: title.trim(), category, difficulty, durationMin: Number(duration), servings: Number(servings), image,
      ingredients: ingredients.map(item => ({ name: item.name.trim(), quantity: Number(item.quantity.replace(',', '.')), unit: item.unit.trim() })),
      steps: steps.map(step => step.trim()),
    };
    if (!isRecipe({ ...recipe, id: id ?? 'nouvelle' }) || !Number.isInteger(recipe.durationMin)
      || !Number.isInteger(recipe.servings) || recipe.servings > 8) {
      setError('Renseignez le titre, une durée entière positive, 1 à 8 portions, des ingrédients complets et au moins une étape.');
      return;
    }
    save(user, recipe, id);
    navigation.goBack();
  }
  if (id && !original) return <AppLayout><Text danger>Cette recette personnelle est introuvable.</Text></AppLayout>;
  return <AppLayout>
    <Header title={id ? 'Modifier la recette' : 'Nouvelle recette'} />
    <Input value={title} onChangeText={setTitle} placeholder="Titre" />
    <Text>Catégorie</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {categories.map(value => <Button key={value} label={value} secondary={category !== value} onPress={() => setCategory(value)} />)}
    </View>
    <Text>Difficulté</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {difficulties.map(value => <Button key={value} label={value} secondary={difficulty !== value} onPress={() => setDifficulty(value)} />)}
    </View>
    <Text>Durée et portions</Text>
    <Input value={duration} onChangeText={setDuration} placeholder="Durée (minutes)" keyboardType="number-pad" />
    <Input value={servings} onChangeText={setServings} placeholder="Nombre de personnes" keyboardType="number-pad" />
    <Header title="Ingrédients" />
    {ingredients.map((item, index) => <View key={index} style={{ gap: 6 }}>
      <Input value={item.name} onChangeText={value => updateIngredient(index, 'name', value)} placeholder="Nom de l’ingrédient" />
      <Input value={item.quantity} onChangeText={value => updateIngredient(index, 'quantity', value)} placeholder="Quantité" keyboardType="decimal-pad" />
      <Input value={item.unit} onChangeText={value => updateIngredient(index, 'unit', value)} placeholder="Unité (g, ml, pièce…)" />
      <Button label="Retirer cet ingrédient" secondary onPress={() => setIngredients(ingredients.filter((_, i) => i !== index))} />
    </View>)}
    <Button label="Ajouter un ingrédient" secondary onPress={() => setIngredients([...ingredients, blankIngredient()])} />
    <Header title="Étapes" />
    {steps.map((step, index) => <View key={index} style={{ gap: 6 }}>
      <Input value={step} onChangeText={value => setSteps(current => current.map((entry, i) => i === index ? value : entry))} placeholder={'Étape ' + (index + 1)} multiline />
      <Button label="Retirer cette étape" secondary onPress={() => setSteps(steps.filter((_, i) => i !== index))} />
    </View>)}
    <Button label="Ajouter une étape" secondary onPress={() => setSteps([...steps, ''])} />
    <Header title="Photo" /><MediaPicker image={image} change={setImage} />
    {!!error && <Text danger>{error}</Text>}
    <Button label="Enregistrer" onPress={submit} />
    {!!id && <Button label="Supprimer cette recette" secondary onPress={() => Alert.alert('Supprimer la recette ?', title, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { unfavorite(user, id); remove(user, id); navigation.popToTop(); } },
    ])} />}
  </AppLayout>;
}
