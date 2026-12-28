import { Image } from 'expo-image';
import { useUi } from './use-ui';

/* eslint-disable @typescript-eslint/no-require-imports -- React Native loads pictures with require() */

/** The drawings of assets/brand, made by `pnpm icons`, and how wide each is for its height. */
const LOGOS = {
  latin: {
    light: require('../../assets/logo.png'),
    dark: require('../../assets/logo-dark.png'),
    ratio: 186.68 / 64,
  },
  arabic: {
    light: require('../../assets/logo-ar.png'),
    dark: require('../../assets/logo-ar-dark.png'),
    ratio: 181.64 / 64,
  },
};

/** The name beside the mark, in the script the buyer reads, for light or dark pages. */
export function Logo({ height }: { height: number }) {
  const { isDark, rtl } = useUi();
  const { ratio, light, dark } = LOGOS[rtl ? 'arabic' : 'latin'];
  return (
    <Image
      source={isDark ? dark : light}
      accessibilityLabel="Lbeldi"
      contentFit="contain"
      style={{ height, width: height * ratio, alignSelf: 'flex-start' }}
    />
  );
}
