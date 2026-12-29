import { decodeRecipeQr } from '@/utils/portableRecipe';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Input, Text } from '@/components/atoms';
import { RatingStars, RecipeImage } from '@/components/molecules';
import { Header, RequestFeedback } from '@/components/organisms';
import { MediaPicker, Scanner } from '@/components/organisms/MediaPicker';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserId } from '@/hooks/useUserId';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { validDate } from '@/utils/validators';
import type { JournalParams } from '@/navigation/types';
import type { Recipe } from '@/types';

export function Journal({ navigation }: NativeStackScreenProps<JournalParams, 'Liste'>) {
  const user = useUserId();
  const entries = useJournalStore(state => state.byUser[user]);
  return <AppLayout><Header title="Carnet de cuisine" />
    <Button label="Noter un plat réalisé" onPress={() => navigation.navigate('Nouvelle')} />
    {!entries?.length && <Text muted>Vos plats réalisés apparaîtront ici.</Text>}
    {entries?.map(entry => <Button key={entry.id} secondary label={entry.recipeTitle + ' · ' + entry.date + ' · ' + entry.rating + '/5'} onPress={() => navigation.navigate('Entree', { id: entry.id })} />)}
  </AppLayout>;
}
export function JournalDetail({ route }: NativeStackScreenProps<JournalParams, 'Entree'>) {
  const user = useUserId();
  const entry = useJournalStore(state => state.byUser[user]?.find(item => item.id === route.params.id));
  return <AppLayout>{entry ? <>
    <Header title={entry.recipeTitle} subtitle={entry.date + ' · ' + entry.rating + '/5'} />
    <RecipeImage image={entry.image} /><Text>{entry.comment || 'Aucun commentaire.'}</Text>
  </> : <Text danger>Entrée introuvable.</Text>}</AppLayout>;
}
function today() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-');
}
export function JournalForm({ navigation, route }: NativeStackScreenProps<JournalParams, 'Nouvelle'>) {
  const user = useUserId();
  const { catalogue, personal, status, load, error, find } = useRecipesStore(useShallow(state => ({
    catalogue: state.catalogue, personal: state.personal[user], status: state.status, load: state.load, error: state.error, find: state.find,
  })));
  const add = useJournalStore(state => state.add);
  const [recipe, setRecipe] = useState<Recipe>();
  const [choose, setChoose] = useState(false);
  const [image, setImage] = useState('');
  const [date, setDate] = useState(today);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [scanId, setScanId] = useState('');
  const [shared, setShared] = useState<Recipe>();
  const importMany = useRecipesStore(state => state.importMany);
  const [scanning, setScanning] = useState(false);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  useEffect(() => { if (choose && status === 'idle') void load(); }, [choose, status, load]);
  const lookup = useCallback(async (id: string) => {
    setScanId(id);
    setScanning(true);
    setMessage('');
    try {
      const found = await find(user, id);
      if (active.current) { setRecipe(found); setScanId(''); setChoose(false); }
    } catch (failure) {
      if (active.current) setMessage(failure instanceof Error ? failure.message : 'Lecture impossible.');
    } finally { if (active.current) setScanning(false); }
  }, [find, user]);
  const qr = route.params?.qr;
  useEffect(() => {
    if (!qr) return;
    navigation.setParams({ qr: undefined });
    setShared(undefined);
    try {
      const data = decodeRecipeQr(qr);
      if (data) {
        const item = { ...data, id: 'shared' };
        setRecipe(item); setShared(item); setMessage(''); setScanId(''); setChoose(false);
        return;
      }
    } catch { setMessage('La recette contenue dans ce QR est invalide.'); return; }
    const id = /^cooknote:\/\/recipe\/([a-z0-9-]+)$/i.exec(qr.trim())?.[1];
    if (id) void lookup(id);
    else { setScanId(''); setMessage('QR invalide. Format attendu : cooknote://recipe/r-001.'); }
  }, [lookup, navigation, qr]);
  function submit() {
    if (!recipe || !image || !rating || !validDate(date)) {
      setMessage('Sélectionnez une recette, une photo, une note et une date valide.');
      return;
    }
    add(user, { recipeTitle: recipe.title, image, date, rating, comment: comment.trim() });
    navigation.goBack();
  }
  const options = [...catalogue, ...(personal ?? [])];
  return <AppLayout><Header title="Nouveau plat réalisé" />
    <Text>{recipe?.title ?? 'Choisissez la recette réalisée.'}</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Button label={choose ? 'Masquer la liste' : 'Afficher les recettes'} secondary onPress={() => setChoose(!choose)} disabled={scanning} />
      <Button label={scanning ? 'Recherche…' : 'Scanner un QR code'} secondary onPress={() => navigation.navigate('Scan')} disabled={scanning} />
    </View>
    {choose && <><RequestFeedback loading={status === 'loading'} error={error} retry={() => void load()} />
      {options.map(item => <Button key={item.id} label={item.title} secondary disabled={scanning} onPress={() => { setRecipe(item); setChoose(false); setScanId(''); setMessage(''); }} />)}
    </>}
    {!!shared && <Button label="Ajouter la recette reçue à Mes recettes" secondary onPress={() => {
      importMany(user, [shared]); setShared(undefined);
    }} />}
    <Text>Date (AAAA-MM-JJ)</Text><Input value={date} onChangeText={setDate} placeholder="AAAA-MM-JJ" />
    <Text>Note sur 5</Text><RatingStars rating={rating} change={setRating} />
    <Input value={comment} onChangeText={setComment} placeholder="Commentaire" multiline />
    <Text>Photo du plat</Text><MediaPicker image={image} change={setImage} />
    {!!message && <Text danger>{message}</Text>}
    {!!scanId && !scanning && <Button label="Réessayer le QR" secondary onPress={() => void lookup(scanId)} />}
    <Button label="Enregistrer dans le carnet" onPress={submit} disabled={scanning} />
  </AppLayout>;
}


export function JournalScanner({ navigation }: NativeStackScreenProps<JournalParams, 'Scan'>) {
  return <Scanner close={() => navigation.goBack()} onCode={qr => navigation.popTo('Nouvelle', { qr })} />;
}