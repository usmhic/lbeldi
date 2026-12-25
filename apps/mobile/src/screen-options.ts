import type { NativeStackNavigationOptions } from 'expo-router';
import { useUi } from './ui-theme';

/** Native headers in the brand's colours. The system draws the back button, titles and search. */
export function useScreenOptions(): NativeStackNavigationOptions {
  const { colors } = useUi();
  return {
    headerStyle: { backgroundColor: colors.wool },
    headerLargeStyle: { backgroundColor: colors.wool },
    headerTintColor: colors.madder,
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    headerTitleStyle: { color: colors.ink },
    headerLargeTitleStyle: { color: colors.ink },
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: colors.wool },
  };
}
