import { rugFor } from '@lbeldi/shared';
import { Image } from 'expo-image';
import { type Href, Link, router } from 'expo-router';
import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Image as TiledImage,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  type RefreshControlProps,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from './haptics';
import { Icon, type IconName } from './icon';
import { RUGS } from './rugs';
import { useStore } from './store';
import { useUi } from './ui-theme';

/** A cooperative's photo, or a woven placeholder until they upload one. */
export function Art({
  seed,
  src,
  label,
  style,
}: {
  seed: string;
  src?: string | null;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, styles } = useUi();
  if (src)
    return (
      <View style={[styles.art, { backgroundColor: colors.woolDark }, style]}>
        <Image
          source={src}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          accessible={Boolean(label)}
          accessibilityLabel={label}
        />
      </View>
    );
  const rug = rugFor(seed);
  return (
    <View style={[styles.art, { backgroundColor: rug.background }, style]}>
      <TiledImage
        source={RUGS[rug.variant]}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
        resizeMode="repeat"
        accessible={Boolean(label)}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function VerifiedBadge({ status }: { status: string }) {
  const { t } = useStore();
  const { colors, styles } = useUi();
  const verified = status === 'VERIFIED';
  const color = verified ? colors.majorelle : colors.warning;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: verified ? colors.majorelleSoft : colors.warningSoft },
      ]}
    >
      <Icon name={verified ? 'verified' : 'clock'} size={14} color={color} />
      <Text style={{ color, fontSize: 13, fontWeight: '600' }}>
        {verified ? t('common.verified') : t('common.pending')}
      </Text>
    </View>
  );
}

/** Android ripples and iOS dims, so a press feels like the rest of the phone. */
export function Touch({
  onPress,
  disabled,
  style,
  ripple,
  children,
  ref,
  ...rest
}: Omit<ComponentProps<typeof Pressable>, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  ripple?: string;
  children: ReactNode;
  ref?: Ref<View>;
}) {
  const { isDark } = useUi();
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      android_ripple={{
        color: ripple ?? (isDark ? 'rgba(255,255,255,0.14)' : 'rgba(35,22,25,0.1)'),
        foreground: true,
      }}
      style={({ pressed }) => [
        style,
        { opacity: disabled ? 0.45 : pressed && process.env.EXPO_OS !== 'android' ? 0.7 : 1 },
      ]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  disabled,
  busy,
  icon,
  variant = 'primary',
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'quiet';
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, styles, white } = useUi();
  const primary = variant === 'primary';
  const fg = primary ? white : colors.madder;
  return (
    <Touch
      // Without it the iPhone would read the icon's name out loud too.
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      onPress={onPress}
      disabled={disabled || busy}
      ripple={primary ? 'rgba(255,255,255,0.2)' : undefined}
      style={[
        styles.button,
        { backgroundColor: primary ? colors.madderFill : colors.woolDark },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : icon ? (
        <Icon name={icon} size={19} color={fg} />
      ) : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Touch>
  );
}

/**
 * A card that opens a page. On iOS, holding it shows a preview, and on iOS 18 and later the page
 * grows out of the card.
 */
export function CardLink({
  href,
  style,
  children,
}: {
  href: Href;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { styles } = useUi();
  return (
    <Link href={href} asChild>
      <Link.Trigger withAppleZoom>
        <Touch accessibilityRole="link" style={StyleSheet.flatten([styles.card, style])}>
          {children}
        </Touch>
      </Link.Trigger>
      <Link.Preview />
    </Link>
  );
}

/** A row of filters that scrolls sideways; one is always chosen. */
export function Chips<T extends string | undefined>({
  options,
  value,
  label,
  onChange,
}: {
  options: readonly T[];
  value: T;
  label: (option: T) => string;
  onChange: (option: T) => void;
}) {
  const { colors, styles } = useUi();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}
      style={{ marginHorizontal: -16, flexGrow: 0 }}
    >
      {options.map((option) => {
        const selected = option === value;
        return (
          <Touch
            key={option ?? 'all'}
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              haptics.select();
              onChange(option);
            }}
            style={[styles.chip, { backgroundColor: selected ? colors.ink : colors.woolDark }]}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: selected ? '600' : '400',
                color: selected ? colors.wool : colors.ink,
              }}
            >
              {label(option)}
            </Text>
          </Touch>
        );
      })}
    </ScrollView>
  );
}

/** A labelled group on a card, like iOS grouped lists and Android cards. */
export function Section({
  title,
  children,
  style,
}: {
  title?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { styles } = useUi();
  return (
    <View style={[styles.section, style]}>
      {title ? (
        <Text accessibilityRole="header" style={styles.h2}>
          {title}
        </Text>
      ) : null}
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
  tone?: 'info' | 'warning' | 'danger';
}) {
  const { colors, styles } = useUi();
  const [background, color] = {
    info: [colors.majorelleSoft, colors.majorelle],
    warning: [colors.warningSoft, colors.warning],
    danger: [colors.dangerSoft, colors.danger],
  }[tone];
  return (
    <View
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      style={[styles.notice, { backgroundColor: background }]}
    >
      <Icon name={icon} size={18} color={color} />
      <Text style={{ flex: 1, color, fontSize: 14, lineHeight: 20, textAlign: 'left' }}>
        {text}
      </Text>
    </View>
  );
}

/** A text field with a visible label above it, read out by screen readers. */
export function Field({
  label,
  required,
  ref,
  ...input
}: TextInputProps & {
  label: string;
  required?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}) {
  const { colors, styles } = useUi();
  const [focused, setFocused] = useState(false);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => field.current!, []);
  return (
    <View>
      <Text style={styles.label} onPress={() => field.current?.focus()}>
        {label}
        {required ? <Text style={{ color: colors.madder }}> *</Text> : null}
      </Text>
      <TextInput
        ref={field}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        selectionColor={colors.madder}
        cursorColor={colors.madder}
        clearButtonMode="while-editing"
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[styles.input, focused && { borderColor: colors.madder }]}
      />
    </View>
  );
}

/**
 * A page with a form: it shrinks when the keyboard opens, so the field being filled in and the main
 * button stay in view. Android draws the keyboard over the app too, so both phones need it.
 */
export function FormPage({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  const page = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  return (
    <View
      ref={page}
      style={styles.screen}
      // How far down the page starts: under a header, or at the top of the screen.
      onLayout={() => page.current?.measureInWindow((_x, y) => setTop(y))}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={top}>
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

/** Pull to refresh, in the brand colour. */
export function Refresh(props: RefreshControlProps) {
  const { colors } = useUi();
  return (
    <RefreshControl
      tintColor={colors.madder}
      colors={[colors.madder]}
      progressBackgroundColor={colors.surface}
      {...props}
    />
  );
}

/** The way to the cart from pages that sit above the tabs. Empty while the cart is. */
export function CartButton() {
  const { t, cart } = useStore();
  const { colors, styles } = useUi();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  if (count === 0) return null;
  return (
    <Touch
      accessibilityLabel={`${t('nav.cart')}, ${count}`}
      hitSlop={8}
      onPress={() => router.navigate('/cart')}
      style={[styles.row, { gap: 4, paddingHorizontal: 8, minHeight: 36, borderRadius: 18 }]}
    >
      <Icon name="bag" size={22} color={colors.madder} />
      <Text style={{ color: colors.madder, fontSize: 16, fontWeight: '600' }}>{count}</Text>
    </Touch>
  );
}

/** Actions that stay within reach of the thumb while the page scrolls. */
export function BottomBar({ children }: { children: ReactNode }) {
  const { styles } = useUi();
  const { bottom } = useSafeAreaInsets();
  return <View style={[styles.bar, { paddingBottom: Math.max(bottom, 12) }]}>{children}</View>;
}

export function Loading() {
  const { colors, styles } = useUi();
  const { t } = useStore();
  return (
    <View style={[styles.screen, styles.center]}>
      <ActivityIndicator
        size="large"
        color={colors.madder}
        accessibilityLabel={t('common.loading')}
      />
    </View>
  );
}

/** An empty list, a lost connection or a finished order: one picture, one sentence, one action. */
export function Message({
  icon,
  color,
  title,
  children,
  action,
}: {
  icon: IconName;
  color?: string;
  title: string;
  children?: ReactNode;
  action?: { title: string; onPress: () => void };
}) {
  const { colors, styles } = useUi();
  return (
    <View style={[styles.center, { flexGrow: 1, padding: 32, gap: 16 }]}>
      <Icon name={icon} size={52} color={color ?? colors.muted} />
      <Text style={[styles.h3, { textAlign: 'center' }]}>{title}</Text>
      {children}
      {action ? <Button variant="quiet" title={action.title} onPress={action.onPress} /> : null}
    </View>
  );
}

export function LoadFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useStore();
  const { styles } = useUi();
  return (
    <View style={styles.screen}>
      <Message
        icon="offline"
        title={t('errors.offline')}
        action={{ title: t('common.retry'), onPress: onRetry }}
      />
    </View>
  );
}
