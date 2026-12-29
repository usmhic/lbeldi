import { Switch, Text, View } from 'react-native';
import { useUi } from './use-ui';

/** Yes or no, with the phone's own switch. */
export function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors, styles, white } = useUi();
  return (
    <View style={[styles.row, { gap: 12, minHeight: 44 }]}>
      <Text style={[styles.body, { flex: 1 }]}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.madderFill }}
        thumbColor={process.env.EXPO_OS === 'android' ? white : undefined}
      />
    </View>
  );
}
