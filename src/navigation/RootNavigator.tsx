import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { DefaultTheme, NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationProp } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
import { ThemeProvider, useTheme } from '@/theme';
import { Login, Register } from '@/screens/AuthScreens';
import { CategoryScreen, Discover } from '@/screens/DiscoverScreens';
import { DiscoverDetail, PersonalDetail } from '@/screens/RecipeDetail';
import { Personal, RecipeForm } from '@/screens/PersonalScreens';
import { Journal, JournalDetail, JournalForm, JournalScanner } from '@/screens/JournalScreens';
import { Shopping } from '@/screens/ShoppingScreen';
import { Profile } from '@/screens/ProfileScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useJournalStore } from '@/store/useJournalStore';
import { defaults, useSettingsStore } from '@/store/useSettingsStore';
import { setSimulation } from '@/repositories/recipeRepository';
import type { AuthParams, DiscoverParams, JournalParams, PersonalParams, PrivateParams, TabsParams } from './types';

const Auth = createNativeStackNavigator<AuthParams>();
const Private = createNativeStackNavigator<PrivateParams>();
const Tabs = createBottomTabNavigator<TabsParams>();
const Discovery = createNativeStackNavigator<DiscoverParams>();
const Collection = createNativeStackNavigator<PersonalParams>();
const Notebook = createNativeStackNavigator<JournalParams>();
const stores = [useAuthStore.persist, useRecipesStore.persist, useFavoritesStore.persist, useShoppingStore.persist, useJournalStore.persist, useSettingsStore.persist];

function ProfileLink() {
  const nav = useNavigation<NativeStackNavigationProp<PrivateParams>>();
  const theme = useTheme();
  return <Pressable accessibilityRole="button" onPress={() => nav.navigate('Profil')} hitSlop={12}>
    <Text style={{ color: theme.accent, fontWeight: '700' }}>Profil</Text>
  </Pressable>;
}
function DiscoverStack() {
  return <Discovery.Navigator screenOptions={{ headerRight: () => <ProfileLink /> }}>
    <Discovery.Screen name="Accueil" component={Discover} options={{ title: 'CookNote' }} />
    <Discovery.Screen name="Categorie" component={CategoryScreen} options={{ title: 'Catégorie' }} />
    <Discovery.Screen name="Recette" component={DiscoverDetail} options={{ title: 'Recette' }} />
  </Discovery.Navigator>;
}
function PersonalStack() {
  return <Collection.Navigator screenOptions={{ headerRight: () => <ProfileLink /> }}>
    <Collection.Screen name="Collection" component={Personal} options={{ title: 'Mes recettes' }} />
    <Collection.Screen name="Formulaire" component={RecipeForm} options={{ title: 'Ma recette' }} />
    <Collection.Screen name="Recette" component={PersonalDetail} />
  </Collection.Navigator>;
}
function JournalStack() {
  return <Notebook.Navigator screenOptions={{ headerRight: () => <ProfileLink /> }}>
    <Notebook.Screen name="Liste" component={Journal} options={{ title: 'Carnet' }} />
    <Notebook.Screen name="Nouvelle" component={JournalForm} options={{ title: 'Nouvelle entrée' }} />
    <Notebook.Screen name="Scan" component={JournalScanner} options={{ presentation: 'fullScreenModal', headerShown: false }} />
    <Notebook.Screen name="Entree" component={JournalDetail} options={{ title: 'Plat réalisé' }} />
  </Notebook.Navigator>;
}
function AppTabs() {
  const theme = useTheme();
  return <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: theme.accent, tabBarInactiveTintColor: theme.muted, tabBarLabelPosition: 'below-icon' }}>
    <Tabs.Screen name="Découvrir" component={DiscoverStack} options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21 }}>⌂</Text> }} />
    <Tabs.Screen name="Mes recettes" component={PersonalStack} options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21 }}>♡</Text> }} />
    <Tabs.Screen name="Courses" component={Shopping} options={{ headerShown: true, headerRight: () => <ProfileLink />, tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21 }}>☑</Text> }} />
    <Tabs.Screen name="Carnet" component={JournalStack} options={{ tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 21 }}>▤</Text> }} />
  </Tabs.Navigator>;
}
function Navigation() {
  const user = useAuthStore(state => state.userId);
  const simulate = useSettingsStore(state => user ? (state.byUser[user] ?? defaults).simulate : false);
  const theme = useTheme();
  useEffect(() => { setSimulation(simulate); }, [simulate, user]);
  return <NavigationContainer onReady={() => void BootSplash.hide({ fade: true }).catch(() => {})} theme={{
    ...DefaultTheme, dark: theme.bg === '#10231d',
    colors: { primary: theme.accent, background: theme.bg, card: theme.card, text: theme.ink, border: theme.line, notification: theme.danger },
  }}>
    {user ? <Private.Navigator key={user}>
      <Private.Screen name="Onglets" component={AppTabs} options={{ headerShown: false }} />
      <Private.Screen name="Profil" component={Profile} />
    </Private.Navigator> : <Auth.Navigator>
      <Auth.Screen name="Connexion" component={Login} />
      <Auth.Screen name="Inscription" component={Register} />
    </Auth.Navigator>}
  </NavigationContainer>;
}
export default function App() {
  const [ready, setReady] = useState(() => stores.every(store => store.hasHydrated()));
  const [failure, setFailure] = useState(false);
  useEffect(() => {
    const check = () => { if (stores.every(store => store.hasHydrated())) setReady(true); };
    const unsubscribers = stores.map(store => store.onFinishHydration(check));
    check();
    const timeout = setTimeout(() => {
      if (stores.some(store => !store.hasHydrated())) {
        setFailure(true);
        void BootSplash.hide({ fade: true }).catch(() => {});
      }
    }, 3000);
    return () => { clearTimeout(timeout); unsubscribers.forEach(unsubscribe => unsubscribe()); };
  }, []);
  if (!ready) return failure ? <SafeAreaProvider><Text style={{ margin: 32 }}>Impossible de relire le stockage local. Fermez puis rouvrez CookNote.</Text></SafeAreaProvider> : null;
  return <SafeAreaProvider><ThemeProvider><Navigation /></ThemeProvider></SafeAreaProvider>;
}
