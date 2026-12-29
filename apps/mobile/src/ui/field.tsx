import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';
import { useUi } from './use-ui';

/** A text field with a visible label above it, read out by screen readers. */
export function Field({
  label,
  required,
  ref,
  ...input
}: TextInputProps & {
  label: string;
  required?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}) {
  const { colors, styles } = useUi();
  const [focused, setFocused] = useState(false);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => field.current!, []);
  return (
    <View>
      <Text style={styles.label} onPress={() => field.current?.focus()}>
        {label}
        {required ? <Text style={{ color: colors.madder }}> *</Text> : null}
      </Text>
      <TextInput
        ref={field}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        selectionColor={colors.madder}
        cursorColor={colors.madder}
        clearButtonMode="while-editing"
        {...input}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[
          styles.input,
          input.multiline && styles.longInput,
          focused && { borderColor: colors.madder },
        ]}
      />
    </View>
  );
}
