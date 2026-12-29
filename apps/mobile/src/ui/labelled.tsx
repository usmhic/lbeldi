import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useUi } from './use-ui';

/** A name above something that is not a text field: a row of choices, or photos. */
export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  const { styles } = useUi();
  return (
    <View accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}
