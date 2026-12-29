import { I18nManager, StyleSheet, useColorScheme } from 'react-native';
import { GAP } from '@/domain/layout';
import { type Colors, dark, light, white } from './theme';

function createStyles(colors: Colors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.wool },
    /** The width and the sides come from `useLayout`. */
    page: { width: '100%', alignSelf: 'center', paddingVertical: 16, gap: 16, flexGrow: 1 },
    cardRow: { gap: GAP },
    cell: { flex: 1 },
    strip: { marginHorizontal: -16, flexGrow: 0 },
    stripContent: { gap: 10, paddingHorizontal: 16 },
    center: { alignItems: 'center', justifyContent: 'center' },
    row: { flexDirection: 'row', alignItems: 'center' },
    between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    art: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    /** A round place for an icon. */
    disc: { width: 52, height: 52, borderRadius: 26 },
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
      borderRadius: 999,
      minHeight: 50,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    buttonText: { fontWeight: '600', fontSize: 16, flexShrink: 1, textAlign: 'center' },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderCurve: 'continuous',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.line,
      overflow: 'hidden',
    },
    section: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderCurve: 'continuous',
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
      borderCurve: 'continuous',
      padding: 12,
    },
    chip: {
      borderRadius: 999,
      minHeight: 40,
      paddingHorizontal: 16,
      justifyContent: 'center',
      overflow: 'hidden',
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.ink,
      textAlign: 'left',
      marginBottom: 6,
    },
    eyebrow: { color: colors.madder, fontSize: 13, fontWeight: '600', textAlign: 'left' },
    h1: { fontSize: 28, fontWeight: '700', color: colors.ink, textAlign: 'left' },
    h2: { fontSize: 20, fontWeight: '700', color: colors.ink, textAlign: 'left' },
    h3: { fontSize: 17, fontWeight: '600', color: colors.ink, textAlign: 'left' },
    body: { fontSize: 16, color: colors.ink, lineHeight: 23, textAlign: 'left' },
    muted: { fontSize: 14, color: colors.muted, textAlign: 'left' },
    price: { fontSize: 16, fontWeight: '700', color: colors.madder, textAlign: 'left' },
    input: {
      backgroundColor: colors.wool,
      borderRadius: 12,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: colors.line,
      paddingHorizontal: 14,
      minHeight: 50,
      fontSize: 16,
      color: colors.ink,
    },
    longInput: { minHeight: 130, paddingVertical: 12, textAlignVertical: 'top' },
    /** Stays at the bottom of the screen, above the home indicator. */
    bar: {
      paddingTop: 12,
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
    },
    barContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      width: '100%',
      alignSelf: 'center',
    },
  });
}

const themes = {
  light: { colors: light, styles: createStyles(light), isDark: false },
  dark: { colors: dark, styles: createStyles(dark), isDark: true },
};

/** Colours and shared styles that follow the phone's light or dark setting. */
export function useUi() {
  const scheme = useColorScheme();
  return { ...themes[scheme === 'dark' ? 'dark' : 'light'], white, rtl: I18nManager.isRTL };
}
