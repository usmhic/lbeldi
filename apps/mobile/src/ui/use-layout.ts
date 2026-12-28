import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { layoutFor } from '@/domain/layout';

/** How pages use this window. It changes when the phone turns or the window is resized. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  return {
    ...layoutFor(width, Math.max(left, right)),
    window: width,
    /** A large picture never fills a phone on its side. */
    pictureHeight: (most: number) => Math.min(width, most, height * 0.6),
  };
}
