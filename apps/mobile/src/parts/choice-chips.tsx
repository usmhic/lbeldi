import { useState } from 'react';
import { Chips, Labelled } from '@/ui';

/** One answer among many, in a row that scrolls sideways. What was chosen before comes first. */
export function ChoiceChips<T extends string>({
  title,
  options,
  value,
  label,
  onChange,
}: {
  title: string;
  options: readonly T[];
  value: T | undefined;
  label: (option: T) => string;
  onChange: (option: T) => void;
}) {
  // In the order it started with, so that nothing moves away under a finger.
  const [sorted] = useState(() =>
    value ? [value, ...options.filter((option) => option !== value)] : options,
  );
  return (
    <Labelled label={title}>
      <Chips<T | undefined>
        options={sorted}
        value={value}
        label={(option) => (option ? label(option) : '')}
        onChange={(option) => option && onChange(option)}
      />
    </Labelled>
  );
}
