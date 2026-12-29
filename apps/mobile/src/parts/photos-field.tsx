import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { coopApi } from '@/api';
import { choosePhotos } from '@/device/photos';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { Icon, Labelled, Notice, Strip, Touch, useUi } from '@/ui';
import { Art } from './art';

const SIZE = 104;

/** Photos of a product, a logo or a cover: chosen on the phone and sent right away. */
export function PhotosField({
  label,
  hint,
  photos,
  most,
  onChange,
}: {
  label: string;
  hint?: string;
  photos: string[];
  most: number;
  onChange: (photos: string[]) => void;
}) {
  const { t, token } = useStore();
  const { colors, styles } = useUi();
  const { busy, error, run } = useAction();
  const [waiting, setWaiting] = useState(0);
  const square = { width: SIZE, height: SIZE, borderRadius: 14 };

  const add = async () => {
    const chosen = await choosePhotos(most - photos.length);
    if (!token || chosen.length === 0) return;
    await run(
      async () => {
        let all = photos;
        for (const [i, photo] of chosen.entries()) {
          setWaiting(chosen.length - i);
          all = [...all, (await coopApi.upload(token, photo)).url];
          onChange(all);
        }
      },
      { 400: 'upload.unsupported' },
    );
    setWaiting(0);
  };

  return (
    <Labelled label={label}>
      <Strip>
        {photos.map((url, i) => (
          <View key={url}>
            <Art
              seed={url}
              src={url}
              style={square}
              label={t('common.photoOf', { n: i + 1, total: photos.length })}
            />
            <Touch
              accessibilityLabel={`${t('upload.remove')}, ${i + 1}`}
              hitSlop={8}
              disabled={busy}
              onPress={() => onChange(photos.filter((other) => other !== url))}
              style={[
                styles.center,
                {
                  position: 'absolute',
                  top: 6,
                  end: 6,
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              <Icon name="delete" size={16} color={colors.danger} />
            </Touch>
          </View>
        ))}
        {photos.length < most && (
          <Touch
            accessibilityLabel={t(most > 1 ? 'upload.add' : 'upload.choose')}
            disabled={busy}
            onPress={() => void add()}
            style={[styles.center, square, { gap: 6, backgroundColor: colors.woolDark }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.madder} />
            ) : (
              <Icon name="photo" size={26} color={colors.madder} />
            )}
            {waiting > 1 && <Text style={styles.muted}>{waiting}</Text>}
          </Touch>
        )}
      </Strip>
      {hint && <Text style={[styles.muted, { marginTop: 8 }]}>{hint}</Text>}
      {error && <Notice tone="danger" icon="alert" text={t('upload.failed', { reason: error })} />}
    </Labelled>
  );
}
