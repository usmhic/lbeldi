import type { Address } from '@lbeldi/shared';
import { type ComponentRef, useRef } from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import { useStore } from '@/state/store';
import { Field } from '@/ui';

/** Native keyboard and autofill hints for each address field. */
const FIELDS: { key: keyof Address; required?: boolean; input: TextInputProps }[] = [
  { key: 'fullName', required: true, input: { autoComplete: 'name', textContentType: 'name' } },
  {
    key: 'line1',
    required: true,
    input: { autoComplete: 'address-line1', textContentType: 'streetAddressLine1' },
  },
  { key: 'line2', input: { autoComplete: 'address-line2', textContentType: 'streetAddressLine2' } },
  {
    key: 'city',
    required: true,
    input: { autoComplete: 'postal-address-locality', textContentType: 'addressCity' },
  },
  {
    key: 'postalCode',
    input: {
      autoComplete: 'postal-code',
      textContentType: 'postalCode',
      // Letters too: many countries have them in their postal codes.
      autoCapitalize: 'characters',
    },
  },
  {
    key: 'country',
    required: true,
    input: { autoCapitalize: 'characters', maxLength: 2, autoCorrect: false },
  },
  {
    key: 'phone',
    input: { autoComplete: 'tel', textContentType: 'telephoneNumber', keyboardType: 'phone-pad' },
  },
];

export const isComplete = (address: Partial<Address>) =>
  FIELDS.every((f) => !f.required || address[f.key]?.trim());

/** Where to send the order. The keyboard's button leads from one field to the next. */
export function AddressFields({
  address,
  onChange,
}: {
  address: Partial<Address>;
  onChange: (change: Partial<Address>) => void;
}) {
  const { t } = useStore();
  const fields = useRef<Partial<Record<keyof Address, ComponentRef<typeof TextInput> | null>>>({});
  return (
    <>
      {FIELDS.map((f, i) => {
        const next = FIELDS[i + 1];
        return (
          <Field
            key={f.key}
            ref={(node) => {
              fields.current[f.key] = node;
            }}
            label={t(`checkout.${f.key}`)}
            required={f.required}
            value={address[f.key] ?? ''}
            autoCapitalize="words"
            maxLength={200}
            returnKeyType={next ? 'next' : 'done'}
            submitBehavior={next ? 'submit' : 'blurAndSubmit'}
            onSubmitEditing={() => next && fields.current[next.key]?.focus()}
            {...f.input}
            onChangeText={(value) => onChange({ [f.key]: value })}
          />
        );
      })}
    </>
  );
}
