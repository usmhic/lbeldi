import { type Href, Link } from 'expo-router';
import type { ComponentProps, ReactNode, Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type View,
  type ViewStyle,
} from 'react-native';
import { haptics } from '@/device/haptics';
import { Icon, type IconName } from './icon';
import { Strip } from './page';
import { useUi } from './use-ui';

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
    <Strip>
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
    </Strip>
  );
}
