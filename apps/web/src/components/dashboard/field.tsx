'use client';

import { type ReactNode, useId } from 'react';

/** A labelled form control. The label is tied to the control through a generated id. */
export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; 'aria-describedby'?: string }) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children({ id, 'aria-describedby': hintId })}
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="notice bg-red-50 text-red-800">
      {message}
    </p>
  );
}

export function SaveBar({
  busy,
  saved,
  label,
  savedLabel,
}: {
  busy: boolean;
  saved: boolean;
  label: string;
  savedLabel: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <button type="submit" className="btn" disabled={busy}>
        {label}
      </button>
      <span role="status" className="text-sm font-medium text-olive">
        {saved ? savedLabel : ''}
      </span>
    </div>
  );
}
