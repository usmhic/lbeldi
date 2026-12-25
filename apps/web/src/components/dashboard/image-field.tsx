'use client';

import { useTranslations } from 'next-intl';
import { type ChangeEvent, useId, useRef, useState } from 'react';
import { useSession } from '@/components/providers';
import { uploadImage } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif';

function useUploader() {
  const t = useTranslations('upload');
  const errorText = useErrorText();
  const { token } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: File[]): Promise<string[]> {
    if (!token || files.length === 0) return [];
    setBusy(true);
    setError(null);
    const urls: string[] = [];
    try {
      for (const file of files) urls.push((await uploadImage(token, file)).url);
    } catch (e) {
      setError(t('failed', { reason: errorText(e, { 400: 'upload.unsupported' }) }));
    } finally {
      setBusy(false);
    }
    return urls;
  }
  return { busy, error, upload };
}

/** A visually hidden file input opened by a regular button, so keyboard users can reach it. */
function PickButton({
  label,
  busy,
  multiple = false,
  onFiles,
  describedBy,
}: {
  label: string;
  busy: boolean;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  describedBy?: string;
}) {
  const t = useTranslations('upload');
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        className="btn-secondary"
        disabled={busy}
        aria-describedby={describedBy}
        onClick={() => input.current?.click()}
      >
        {busy ? t('uploading') : label}
      </button>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        hidden
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
    </>
  );
}

/** One optional image, such as a logo or a cover photo. */
export function ImageField({
  label,
  value,
  onChange,
  aspect = 'aspect-video',
}: {
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  aspect?: string;
}) {
  const t = useTranslations('upload');
  const hintId = useId();
  const { busy, error, upload } = useUploader();
  return (
    <fieldset className="space-y-2">
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap items-center gap-4">
        <div
          className={`${aspect} w-40 shrink-0 overflow-hidden rounded-xl border border-line bg-wool-dark`}
        >
          {value && (
            // eslint-disable-next-line @next/next/no-img-element -- images come from the API's host
            <img src={value} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <PickButton
            label={value ? t('replace') : t('choose')}
            busy={busy}
            describedBy={hintId}
            onFiles={async (files) => {
              const [url] = await upload(files.slice(0, 1));
              if (url) onChange(url);
            }}
          />
          {value && (
            <button type="button" className="btn-ghost text-red-700" onClick={() => onChange(null)}>
              {t('remove')}
            </button>
          )}
        </div>
      </div>
      <p id={hintId} className="text-xs text-muted">
        {t('hint')}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** An ordered list of product photos. The first one is the main photo. */
export function ImageListField({
  label,
  hint,
  value,
  onChange,
  max = 10,
}: {
  label: string;
  hint: string;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const t = useTranslations('upload');
  const hintId = useId();
  const { busy, error, upload } = useUploader();
  const full = value.length >= max;
  return (
    <fieldset className="space-y-3">
      <legend className="label">{label}</legend>
      <p id={hintId} className="text-xs text-muted">
        {hint} {t('hint')}
      </p>
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {value.map((url, i) => (
            <li key={url} className="space-y-1.5">
              <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-wool-dark">
                {/* eslint-disable-next-line @next/next/no-img-element -- images come from the API's host */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute start-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-xs font-medium text-white">
                    {t('main')}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-3 text-xs">
                {i > 0 && (
                  <button
                    type="button"
                    className="font-medium text-majorelle"
                    onClick={() => onChange([url, ...value.filter((u) => u !== url)])}
                  >
                    {t('makeMain')}
                  </button>
                )}
                <button
                  type="button"
                  className="font-medium text-red-700"
                  onClick={() => onChange(value.filter((u) => u !== url))}
                >
                  {t('remove')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {full ? (
        <p className="text-sm text-muted">{t('tooMany', { count: max })}</p>
      ) : (
        <PickButton
          label={t('add')}
          busy={busy}
          multiple
          describedBy={hintId}
          onFiles={async (files) => {
            const urls = await upload(files.slice(0, max - value.length));
            if (urls.length) onChange([...value, ...urls]);
          }}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
