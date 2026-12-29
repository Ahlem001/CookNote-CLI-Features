import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, View } from 'react-native';
import { useTheme } from '@/theme';
export function AppLayout({ children, scroll = true }: PropsWithChildren<{scroll?: boolean}>) {
  const theme = useTheme();
  return <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: theme.bg }}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: theme.bg }}>
    <StatusBar barStyle={theme.bg === '#10231d' ? 'light-content' : 'dark-content'} />
    {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 28 }}>{children}</ScrollView>
      : <View style={{ flex: 1 }}>{children}</View>}
  </KeyboardAvoidingView></SafeAreaView>;
}

