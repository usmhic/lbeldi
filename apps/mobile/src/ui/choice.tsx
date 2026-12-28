import { FieldGroup, Picker } from '@expo/ui';
import {
  background,
  listRowBackground,
  scrollContentBackground,
} from '@expo/ui/swift-ui/modifiers';
import type { ReactElement } from 'react';
import type { Colors } from './theme';

export interface Choice<T extends string> {
  title: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** The iPhone paints a grey-blue page behind a form; ours is wool. */
export const pageModifiers = (colors: Colors) => [
  scrollContentBackground('hidden'),
  background(colors.wool),
];

/** Its boxes are a neutral grey in the dark; ours have the colour of the cards. */
export const sectionModifiers = (colors: Colors) => [listRowBackground(colors.surface)];

/**
 * One choice among a few, as a section of a `FieldGroup`: the iPhone's menu here, and rows with radio
 * buttons in `choice.android.tsx`. A function, because a `FieldGroup` only knows sections written
 * directly inside it.
 */
export function choiceSection<T extends string>(choice: Choice<T>, colors: Colors): ReactElement {
  return (
    <FieldGroup.Section
      title={choice.title}
      titleUppercase={false}
      modifiers={sectionModifiers(colors)}
    >
      <Picker
        selectedValue={choice.value}
        onValueChange={choice.onChange}
        accessibilityLabel={choice.title}
      >
        {choice.options.map(({ value, label }) => (
          <Picker.Item key={value} value={value} label={label} />
        ))}
      </Picker>
    </FieldGroup.Section>
  );
}
