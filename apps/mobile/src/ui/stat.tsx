import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useUi } from './use-ui';

/** Figures side by side, two or three to a row. */
export function Stats({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{children}</View>;
}

/** One figure and what it counts, read out together. */
export function Stat({ label, value }: { label: string; value: string | number }) {
  const { styles } = useUi();
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${value}`}
      style={[styles.section, { flexGrow: 1, flexBasis: 140, gap: 4 }]}
    >
      <Text style={styles.muted}>{label}</Text>
      <Text style={[styles.h2, { fontSize: 22 }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}
