import QRCode from 'react-native-qrcode-svg';
import { encodeRecipeQr } from '@/utils/portableRecipe';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDuration } from '@/utils/formatDuration';
import { useCallback, useState } from 'react';
import { Alert, Modal, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Button, Text } from '@/components/atoms';
import { RecipeImage } from '@/components/molecules';
import { Header, RequestFeedback } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useRequest } from '@/hooks/useRequest';
import { useUserId } from '@/hooks/useUserId';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { scaleQuantity } from '@/utils/scaleQuantity';
import type { DiscoverParams, PersonalParams } from '@/navigation/types';
import type { Recipe } from '@/types';
function DetailBody({ recipe, edit }: { recipe: Recipe; edit?: () => void }) {
  const user = useUserId();
  const [qr, setQr] = useState('');
  const [servings, setServings] = useState(Math.min(recipe.servings, 8));
  const favorite = useFavoritesStore(state => state.byUser[user]?.includes(recipe.id) ?? false);
  const toggle = useFavoritesStore(state => state.toggle);
  const add = useShoppingStore(state => state.add);
  function shareQr() {
    try { setQr(encodeRecipeQr(recipe)); }
    catch (error) { Alert.alert('Partage QR', error instanceof Error ? error.message : 'QR indisponible.'); }
  }
  return <>
    <Header title={recipe.title} /><RecipeImage image={recipe.image} />
    <Badge>{recipe.category} · {recipe.difficulty} · {formatDuration(recipe.durationMin)}</Badge>
    <Text>Portions</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Button label="−" secondary disabled={servings <= 1} onPress={() => setServings(servings - 1)} />
      <Text>{servings} personne(s)</Text><Button label="+" secondary disabled={servings >= 8} onPress={() => setServings(servings + 1)} />
    </View>
    <Header title="Ingrédients" />
    {recipe.ingredients.map((item, index) => <Text key={index}>{scaleQuantity(item.quantity, recipe.servings, servings)} {item.unit} · {item.name}</Text>)}
    <Header title="Préparation" />
    {recipe.steps.map((step, index) => <Text key={index}>{index + 1}. {step}</Text>)}
    <Button label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} secondary onPress={() => toggle(user, recipe.id)} />
    <Button label="Ajouter à ma liste de courses" onPress={() => { add(user, recipe, servings); Alert.alert('Courses', 'Ingrédients ajoutés.'); }} />
    {edit && <>
      <Button label="Modifier la recette" secondary onPress={edit} />
      <Button label="Partager par QR" secondary onPress={shareQr} />
    </>}
    <Modal visible={!!qr} animationType="fade" onRequestClose={() => setQr('')}>
      <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, backgroundColor: 'white' }}>
        {!!qr && <QRCode value={qr} size={240} quietZone={12} ecl="L" />}
        <Button label="Fermer" onPress={() => setQr('')} />
      </SafeAreaView>
    </Modal>
  </>;
}
function RecipeDetail({ id, onEdit }: { id: string; onEdit?: () => void }) {
  const user = useUserId();
  const find = useRecipesStore(state => state.find);
  const personal = useRecipesStore(state => state.personal[user]?.find(item => item.id === id));
  const result = useRequest(useCallback(() => personal ? Promise.resolve(personal) : find(user, id), [find, user, id, personal]));
  return <AppLayout><RequestFeedback {...result} />{!result.loading && result.value && <DetailBody recipe={result.value} edit={personal ? onEdit : undefined} />}</AppLayout>;
}
export function DiscoverDetail({ route }: NativeStackScreenProps<DiscoverParams, 'Recette'>) {
  return <RecipeDetail id={route.params.id} />;
}
export function PersonalDetail({ route, navigation }: NativeStackScreenProps<PersonalParams, 'Recette'>) {
  return <RecipeDetail id={route.params.id} onEdit={() => navigation.navigate('Formulaire', { id: route.params.id })} />;
}
