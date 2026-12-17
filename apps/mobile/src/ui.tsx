import { type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useStore } from './store';
import { colors } from './theme';

const PALETTES = [
  ['#b4532a', '#f3e3c9'],
  ['#2346a0', '#e4e9f7'],
  ['#5b6b2f', '#ecefd9'],
  ['#8a3b54', '#f6e3ea'],
  ['#c48a1c', '#fbf0d6'],
] as const;

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

/** Placeholder tile shown until a cooperative uploads photos. */
export function Art({ seed, label, style }: { seed: string; label?: string; style?: ViewStyle }) {
  const [fg, bg] = PALETTES[hash(seed) % PALETTES.length];
  return (
    <View style={[styles.art, { backgroundColor: bg }, style]}>
      <View style={[styles.diamond, { borderColor: fg }]} />
      {label ? <Text style={[styles.artLabel, { color: fg }]} numberOfLines={3}>{label}</Text> : null}
    </View>
  );
}

export function VerifiedBadge({ status }: { status: string }) {
  const { t } = useStore();
  const verified = status === 'VERIFIED';
  return (
    <View style={[styles.badge, { backgroundColor: verified ? '#e4e9f7' : '#fdf0c8' }]}>
      <Text style={{ color: verified ? colors.majorelle : '#8a5a00', fontSize: 12, fontWeight: '600' }}>
        {verified ? `✓ ${t('common.verified')}` : t('common.pending')}
      </Text>
    </View>
  );
}

export function Button({ title, onPress, disabled, variant = 'primary' }: { title: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'ghost' }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'ghost' ? styles.ghost : null,
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, variant === 'ghost' ? { color: colors.ink } : null]}>{title}</Text>
    </Pressable>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

export function Loading() {
  return (
    <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
      <ActivityIndicator color={colors.clay} />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.sand },
  art: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  diamond: { position: 'absolute', width: 80, height: 80, borderWidth: 2, opacity: 0.3, transform: [{ rotate: '45deg' }] },
  artLabel: { fontSize: 16, fontWeight: '700', textAlign: 'center', paddingHorizontal: 12 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  button: { backgroundColor: colors.clay, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center' },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#d9cdbb' },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  card: { backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden', marginBottom: 14 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.ink, textAlign: 'left' },
  h2: { fontSize: 19, fontWeight: '700', color: colors.ink, textAlign: 'left' },
  body: { fontSize: 15, color: colors.ink, lineHeight: 22, textAlign: 'left' },
  muted: { fontSize: 13, color: colors.muted, textAlign: 'left' },
  price: { fontSize: 16, fontWeight: '700', color: colors.clay, textAlign: 'left' },
  input: { backgroundColor: colors.white, borderRadius: 10, borderWidth: 1, borderColor: '#d9cdbb', padding: 12, fontSize: 15, marginBottom: 10, textAlign: 'left' },
});
