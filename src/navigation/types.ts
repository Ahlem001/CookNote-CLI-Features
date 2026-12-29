import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';
export type AuthParams = { Connexion: undefined; Inscription: undefined };
export type DiscoverParams = { Accueil: undefined; Categorie: { category: Category }; Recette: { id: string } };
export type PersonalParams = { Collection: undefined; Formulaire: { id?: string } | undefined; Recette: { id: string } };
export type JournalParams = { Liste: undefined; Nouvelle: { qr?: string } | undefined; Scan: undefined; Entree: { id: string } };
export type TabsParams = { Découvrir: NavigatorScreenParams<DiscoverParams> | undefined; 'Mes recettes': NavigatorScreenParams<PersonalParams> | undefined; Courses: undefined; Carnet: NavigatorScreenParams<JournalParams> | undefined };
export type PrivateParams = { Onglets: NavigatorScreenParams<TabsParams> | undefined; Profil: undefined };
