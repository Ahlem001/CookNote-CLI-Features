import type { PropsWithChildren } from 'react';
import { Pressable, Text as NativeText, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/theme';
export function Text({ children, title, muted, danger }: PropsWithChildren<{title?: boolean; muted?: boolean; danger?: boolean}>) {
  const theme = useTheme();
  return <NativeText style={{ color: danger ? theme.danger : muted ? theme.muted : theme.ink, fontSize: title ? 28 : 16, fontWeight: title ? '800' : '400' }}>{children}</NativeText>;
}
export function Button({ label, onPress, secondary, disabled }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  const theme = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => ({
    backgroundColor: secondary ? theme.card : theme.accent, borderColor: theme.line, borderWidth: secondary ? 1 : 0,
    paddingHorizontal: 15, paddingVertical: 12, borderRadius: 14, minHeight: 46, justifyContent: 'center', opacity: disabled ? .5 : pressed ? .8 : 1,
  })}><NativeText style={{ color: secondary ? theme.ink : theme.onAccent, fontWeight: '700', textAlign: 'center', fontSize: 15 }}>{label}</NativeText></Pressable>;
}
export function Input(props: TextInputProps) {
  const theme = useTheme();
  return <TextInput {...props} accessibilityLabel={props.accessibilityLabel ?? props.placeholder} placeholderTextColor={theme.muted} style={[{ backgroundColor: theme.card, color: theme.ink, borderColor: theme.line, borderWidth: 1, borderRadius: 13, paddingHorizontal: 13, paddingVertical: 11, fontSize: 16 }, props.style]} />;
}
export function Badge({ children }: PropsWithChildren) {
  const theme = useTheme();
  return <NativeText style={{ alignSelf: 'flex-start', backgroundColor: theme.card, color: theme.accent, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, fontWeight: '700' }}>{children}</NativeText>;
}
