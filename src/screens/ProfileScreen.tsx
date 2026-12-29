import { Switch, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserId } from '@/hooks/useUserId';
import { useAuthStore } from '@/store/useAuthStore';
import { countVisibleFavorites, useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { averageRating, useJournalStore } from '@/store/useJournalStore';
import { defaults, useSettingsStore } from '@/store/useSettingsStore';
export function Profile() {
  const user = useUserId();
  const { name, logout } = useAuthStore(useShallow(state => ({ name: state.users.find(item => item.id === user)?.name, logout: state.logout })));
  const created = useRecipesStore(state => state.personal[user]?.length ?? 0);
  const favoriteIds = useFavoritesStore(state => state.byUser[user]);
  const favorites = useRecipesStore(state => countVisibleFavorites(state, user, favoriteIds));
  const { meals, average } = useJournalStore(useShallow(state => ({ meals: state.byUser[user]?.length ?? 0, average: averageRating(state, user) })));
  const settings = useSettingsStore(state => state.byUser[user] ?? defaults);
  const update = useSettingsStore(state => state.update);
  return <AppLayout>
    <Header title={name ?? 'Profil'} subtitle="Votre cuisine en chiffres" />
    <Text>{favorites} favoris</Text><Text>{created} recettes créées</Text><Text>{meals} plats réalisés</Text>
    <Text>{meals ? 'Note moyenne : ' + average.toFixed(1) + '/5' : 'Aucune note enregistrée.'}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text>Thème sombre</Text><Switch accessibilityLabel="Thème sombre" value={settings.dark} onValueChange={dark => update(user, { dark })} />
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text>Simuler des erreurs</Text><Switch accessibilityLabel="Simuler des erreurs" value={settings.simulate} onValueChange={simulate => update(user, { simulate })} />
    </View>
    <Button label="Me déconnecter" onPress={logout} />
  </AppLayout>;
}
