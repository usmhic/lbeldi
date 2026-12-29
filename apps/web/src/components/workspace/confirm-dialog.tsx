'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { useErrorText } from '@/lib/use-error-text';
import { Field, FormError } from '../field';

export interface Question {
  title: string;
  body: string;
  action: string;
  danger?: boolean;
  /** Asks for a reason, and says who reads it. */
  reasonLabel?: string;
  run: (reason: string | undefined) => Promise<unknown>;
}

/** Asks before anything that others notice. It stays open, with the reason, when the change fails. */
export function ConfirmDialog({ question, onClose }: { question: Question; onClose: () => void }) {
  const t = useTranslations();
  const errorText = useErrorText();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-ink/40"
    >
      <form
        className="space-y-4 p-5 sm:p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await question.run(reason.trim() || undefined);
            dialog.current?.close();
          } catch (err) {
            setError(errorText(err));
            setBusy(false);
          }
        }}
      >
        <h2 id={title} className="font-display text-xl font-semibold">
          {question.title}
        </h2>
        <p className="text-sm text-muted">{question.body}</p>
        <FormError message={error} />
        {question.reasonLabel && (
          <Field label={question.reasonLabel}>
            {(p) => (
              <textarea
                {...p}
                className="input"
                rows={3}
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            )}
          </Field>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => dialog.current?.close()}>
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`btn ${question.danger ? 'bg-red-700 hover:bg-red-800' : ''}`}
          >
            {question.action}
          </button>
        </div>
      </form>
    </dialog>
  );
}
