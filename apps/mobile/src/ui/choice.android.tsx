import { FieldGroup, ListItem } from '@expo/ui';
import { RadioButton } from '@expo/ui/jetpack-compose';
import { selectable } from '@expo/ui/jetpack-compose/modifiers';
import type { ReactElement } from 'react';
import type { Choice } from './choice';
import type { Colors } from './theme';

/** Android takes the page's colour from its style. */
export const pageModifiers = (_colors: Colors) => [];

/** And that of its boxes from the rows. */
export const sectionModifiers = (_colors: Colors) => [];

/** Every answer in sight, one tap to change: the list of the Android settings. */
export function choiceSection<T extends string>(choice: Choice<T>, colors: Colors): ReactElement {
  return (
    <FieldGroup.Section title={choice.title} titleUppercase={false}>
      {choice.options.map(({ value, label }) => {
        const selected = value === choice.value;
        return (
          <ListItem
            key={value}
            colors={{ containerColor: colors.surface }}
            modifiers={[selectable(selected, () => choice.onChange(value), 'radioButton')]}
            leading={<RadioButton selected={selected} colors={{ selectedColor: colors.madder }} />}
          >
            {label}
          </ListItem>
        );
      })}
    </FieldGroup.Section>
  );
}
