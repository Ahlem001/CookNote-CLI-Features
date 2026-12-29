import { createContext, useContext, type PropsWithChildren } from 'react';
import { defaults, useSettingsStore } from '@/store/useSettingsStore';
import { useAuthStore } from '@/store/useAuthStore';
const light = { bg: '#f8f5ec', card: '#ffffff', ink: '#19382e', muted: '#527166', accent: '#216451', line: '#d5dfd6', onAccent: '#ffffff', danger: '#9f332c' };
const dark = { bg: '#10231d', card: '#20392f', ink: '#f4f3e9', muted: '#bed1c8', accent: '#9be0bc', line: '#456257', onAccent: '#153a2c', danger: '#ffb3a7' };
const ThemeContext = createContext(light);
export function ThemeProvider({ children }: PropsWithChildren) {
  const user = useAuthStore(state => state.userId);
  const settings = useSettingsStore(state => user ? state.byUser[user] ?? defaults : defaults);
  return <ThemeContext.Provider value={settings.dark ? dark : light}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);
