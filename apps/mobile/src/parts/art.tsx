import { rugFor } from '@lbeldi/shared';
import { Image } from 'expo-image';
import {
  type StyleProp,
  StyleSheet,
  Image as TiledImage,
  View,
  type ViewStyle,
} from 'react-native';
import { useUi } from '@/ui';
import { RUGS } from './rugs';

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
