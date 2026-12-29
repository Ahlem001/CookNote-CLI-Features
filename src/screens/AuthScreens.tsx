import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { Header } from '@/components/organisms';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { validEmail } from '@/utils/validators';
import type { AuthParams } from '@/navigation/types';

function AuthForm({ signingUp, switchForm }: { signingUp: boolean; switchForm: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { login, register, status, error, clearError } = useAuthStore(useShallow(state => ({
    login: state.login, register: state.register, status: state.status, error: state.error, clearError: state.clearError,
  })));
  const nameError = !name.trim();
  const emailError = !validEmail(email);
  const passwordError = password.length < 8;
  const confirmationError = confirmation !== password;
  function submit() {
    setSubmitted(true);
    if (signingUp) {
      if (!nameError && !emailError && !passwordError && !confirmationError) void register(name, email, password);
    } else { void login(email, password); }
  }
  return <AppLayout>
    <Header title="CookNote" subtitle="Des recettes simples pour les petits budgets." />
    {signingUp && <><Text>Nom</Text><Input value={name} onChangeText={setName} placeholder="Votre nom" />
      {submitted && nameError && <Text danger>Indiquez votre nom.</Text>}</>}
    <Text>Adresse email</Text><Input value={email} onChangeText={setEmail} placeholder="exemple@mail.fr" keyboardType="email-address" autoCapitalize="none" />
    {signingUp && submitted && emailError && <Text danger>Indiquez une adresse email valide.</Text>}
    <Text>Mot de passe</Text><Input value={password} onChangeText={setPassword} placeholder="Mot de passe" secureTextEntry={!visible} autoCapitalize="none" />
    {signingUp && submitted && passwordError && <Text danger>Utilisez au moins 8 caractères.</Text>}
    {signingUp && <><Text>Confirmation</Text><Input value={confirmation} onChangeText={setConfirmation} placeholder="Confirmer le mot de passe" secureTextEntry={!visible} autoCapitalize="none" />
      {submitted && confirmationError && <Text danger>Les mots de passe diffèrent.</Text>}</>}
    <Button label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} secondary onPress={() => setVisible(!visible)} />
    {!!error && <Text danger>{error}</Text>}
    <Button label={status === 'loading' ? 'Patientez…' : signingUp ? 'Créer mon compte' : 'Me connecter'} disabled={status === 'loading'} onPress={submit} />
    <Button label={signingUp ? 'Revenir à la connexion' : 'Créer un compte'} secondary disabled={status === 'loading'} onPress={() => { clearError(); switchForm(); }} />
  </AppLayout>;
}
export function Login({ navigation }: NativeStackScreenProps<AuthParams, 'Connexion'>) {
  return <AuthForm signingUp={false} switchForm={() => navigation.navigate('Inscription')} />;
}
export function Register({ navigation }: NativeStackScreenProps<AuthParams, 'Inscription'>) {
  return <AuthForm signingUp switchForm={() => navigation.goBack()} />;
}
