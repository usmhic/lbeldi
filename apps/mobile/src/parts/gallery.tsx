import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useLayout, useUi } from '@/ui';
import { Art } from './art';

/** Swipeable product photos with a dot for each; a woven placeholder when there are none. */
export function Gallery({
  seed,
  images,
  label,
}: {
  seed: string;
  images: string[];
  label: string;
}) {
  const { width } = useWindowDimensions();
  const { colors, styles } = useUi();
  const [page, setPage] = useState(0);
  const height = useLayout().pictureHeight(420);
  if (images.length <= 1)
    return <Art seed={seed} src={images[0]} label={label} style={{ height }} />;
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => setPage(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / width))}
      >
        {images.map((src, i) => (
          <Art
            key={src}
            seed={seed}
            src={src}
            label={`${label} (${i + 1}/${images.length})`}
            style={{ width, height }}
          />
        ))}
      </ScrollView>
      <View style={[styles.row, { justifyContent: 'center', gap: 6, paddingTop: 12 }]}>
        {images.map((src, i) => (
          <View
            key={src}
            style={{
              width: i === page ? 18 : 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: i === page ? colors.madder : colors.line,
            }}
          />
        ))}
      </View>
    </View>
  );
}
