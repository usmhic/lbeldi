import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { useStore } from './store';
import { colors } from './theme';

const PALETTES = [
  ['#c79a5a', '#f7ecd4'],
  ['#5b6b9a', '#e8edf9'],
  ['#7d8a55', '#edf0e1'],
  ['#b07a8a', '#f5e4ea'],
  ['#c08a6a', '#f6e6dc'],
] as const;

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Native vector icon. Arrows flip in right-to-left layouts. */
export function Icon({
  name,
  size = 20,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const flip = I18nManager.isRTL && /arrow|chevron/.test(name);
  return (
    <Ionicons
      name={name}
      size={size}
      color={color}
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    />
  );
}

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

/** A cooperative's photo, or a patterned placeholder tile until they upload one. */
export function Art({
  seed,
  src,
  label,
  style,
}: {
  seed: string;
  src?: string | null;
  label?: string;
  style?: ViewStyle;
}) {
  if (src)
    return (
      <View style={[styles.art, { backgroundColor: colors.sandDark }, style]}>
        <Image
          source={{ uri: src }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          accessible={Boolean(label)}
          accessibilityLabel={label}
        />
      </View>
    );
  const [fg, bg] = PALETTES[hash(seed) % PALETTES.length];
  return (
    <View style={[styles.art, { backgroundColor: bg }, style]}>
      <View style={[styles.diamond, { borderColor: fg }]} />
      <View style={[styles.diamond, { borderColor: fg, transform: [{ rotate: '0deg' }] }]} />
      <View style={[styles.dot, { backgroundColor: fg }]} />
      {label ? (
        <Text style={[styles.artLabel, { color: fg }]} numberOfLines={2}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

export function VerifiedBadge({ status }: { status: string }) {
  const { t } = useStore();
  const verified = status === 'VERIFIED';
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: verified ? colors.majorelleSoft : colors.warningSoft },
      ]}
    >
      <Icon
        name={verified ? 'shield-checkmark-outline' : 'time-outline'}
        size={13}
        color={verified ? colors.majorelle : colors.warning}
      />
      <Text
        style={{
          color: verified ? colors.majorelle : colors.warning,
          fontSize: 12,
          fontWeight: '600',
        }}
      >
        {verified ? t('common.verified') : t('common.pending')}
      </Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  busy,
  icon,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'ghost';
}) {
  const fg = variant === 'ghost' ? colors.ink : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      onPress={onPress}
      disabled={disabled || busy}
      android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: false }}
      style={({ pressed }) => [
        styles.button,
        variant === 'ghost' ? styles.ghost : null,
        { opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : icon ? (
        <Icon name={icon} size={18} color={fg} />
      ) : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

/** A labelled group on a white card, like iOS grouped lists and Android cards. */
export function Section({
  title,
  children,
  style,
}: {
  title?: string;
  children: ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.section, style]}>
      {title ? <Text style={styles.h2}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function Notice({
  icon,
  text,
  tone = 'info',
}: {
  icon: IconName;
  text: string;
  tone?: 'info' | 'warning' | 'success' | 'danger';
}) {
  const palette = {
    info: [colors.majorelleSoft, colors.majorelle],
    warning: [colors.warningSoft, colors.warning],
    success: [colors.oliveSoft, colors.olive],
    danger: ['#fdecea', colors.danger],
  }[tone];
  return (
    <View
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      style={[styles.notice, { backgroundColor: palette[0] }]}
    >
      <Icon name={icon} size={18} color={palette[1]} />
      <Text style={{ flex: 1, color: palette[1], fontSize: 14, lineHeight: 20, textAlign: 'left' }}>
        {text}
      </Text>
    </View>
  );
}

/** A text field with a visible label above it, read out by screen readers. */
export function Field({
  label,
  required,
  ...input
}: TextInputProps & { label: string; required?: boolean }) {
  return (
    <View>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={{ color: colors.clay }}> *</Text> : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={styles.input}
        {...input}
      />
    </View>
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
  diamond: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderWidth: 1.5,
    opacity: 0.45,
    transform: [{ rotate: '45deg' }],
  },
  dot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, opacity: 0.5 },
  artLabel: {
    position: 'absolute',
    bottom: 10,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 12,
    opacity: 0.9,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  button: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.clay,
    borderRadius: 999,
    minHeight: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ghost: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  buttonText: { color: colors.white, fontWeight: '600', fontSize: 15 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    overflow: 'hidden',
    marginBottom: 14,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    padding: 12,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink, textAlign: 'left', marginBottom: 6 },
  h1: { fontSize: 26, fontWeight: '700', color: colors.ink, textAlign: 'left' },
  h2: { fontSize: 19, fontWeight: '700', color: colors.ink, textAlign: 'left' },
  body: { fontSize: 15, color: colors.ink, lineHeight: 22, textAlign: 'left' },
  muted: { fontSize: 13, color: colors.muted, textAlign: 'left' },
  price: { fontSize: 16, fontWeight: '700', color: colors.clay, textAlign: 'left' },
  input: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    minHeight: 48,
    fontSize: 16,
    color: colors.ink,
    textAlign: 'left',
  },
});
