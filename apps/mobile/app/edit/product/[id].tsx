import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type LocalizedText,
  type ProductDto,
  parseDirhams,
} from '@lbeldi/shared';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { coopApi } from '@/api';
import { ChoiceChips } from '@/parts/choice-chips';
import { LanguageSegments } from '@/parts/language-segments';
import { PhotosField } from '@/parts/photos-field';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { useMine } from '@/state/use-load';
import {
  BottomBar,
  Button,
  Field,
  FormPage,
  HeaderButton,
  Labelled,
  LoadFailed,
  Loading,
  Notice,
  Page,
  Section,
  Segments,
} from '@/ui';

const PHOTOS = 10;
type Draft = Pick<
  ProductDto,
  'title' | 'description' | 'howItsMade' | 'category' | 'images' | 'status'
>;
const EMPTY: Draft = {
  title: {},
  description: {},
  howItsMade: {},
  category: 'argan',
  images: [],
  status: 'ACTIVE',
};

/** `/edit/product/new` starts an empty one. */
export default function EditProduct() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useStore();
  const isNew = id === 'new';
  const { data, failed, reload } = useMine(
    useCallback(
      async (token: string) => ({ product: isNew ? undefined : await coopApi.product(token, id) }),
      [isNew, id],
    ),
  );
  return (
    <>
      <Stack.Screen
        options={{ title: t(isNew ? 'dashboard.newProductTitle' : 'dashboard.editProductTitle') }}
      />
      {data ? (
        <Editor product={data.product} />
      ) : failed ? (
        <LoadFailed onRetry={reload} />
      ) : (
        <Loading />
      )}
    </>
  );
}

function Editor({ product }: { product?: ProductDto }) {
  const { t, token, locale } = useStore();
  const { busy, error, run } = useAction();
  const [draft, setDraft] = useState<Draft>(product ?? EMPTY);
  const [price, setPrice] = useState(product ? String(product.priceMad / 100) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '');
  const [language, setLanguage] = useState(locale);
  const change = (some: Partial<Draft>) => setDraft((now) => ({ ...now, ...some }));

  const priceMad = parseDirhams(price);
  const complete =
    Object.values(draft.title).some((title) => title.trim()) &&
    priceMad !== null &&
    /^\d+$/.test(stock.trim());

  const save = () =>
    run(async () => {
      if (!token || priceMad === null) return;
      const { title, description, howItsMade, category, images, status } = draft;
      const input = { title, description, howItsMade, category, images, status };
      const body = { ...input, priceMad, stock: Number(stock) };
      if (product) await coopApi.updateProduct(token, product.id, body);
      else await coopApi.createProduct(token, body);
      router.back();
    });

  const remove = (id: string) =>
    Alert.alert(t('common.delete'), t('dashboard.confirmDelete'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          void run(async () => {
            if (token) await coopApi.deleteProduct(token, id);
            router.back();
          }),
      },
    ]);

  const written = (key: 'title' | 'description' | 'howItsMade') => ({
    value: (draft[key] as LocalizedText)[language] ?? '',
    onChangeText: (text: string) => change({ [key]: { ...draft[key], [language]: text } }),
  });

  return (
    <FormPage>
      {product && (
        <Stack.Screen
          options={{
            headerRight: () => (
              <HeaderButton
                icon="delete"
                label={t('common.delete')}
                onPress={() => remove(product.id)}
              />
            ),
          }}
        />
      )}
      <Page keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
        {error && <Notice tone="danger" icon="alert" text={error} />}
        <Section>
          <PhotosField
            label={t('dashboard.photos')}
            hint={t('dashboard.photosHint')}
            photos={draft.images}
            most={PHOTOS}
            onChange={(images) => change({ images })}
          />
        </Section>
        <Section>
          <Field
            label={t('dashboard.priceMad')}
            required
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />
          <Field
            label={t('dashboard.stock')}
            required
            value={stock}
            onChangeText={setStock}
            keyboardType="number-pad"
          />
          <ChoiceChips
            title={t('product.category')}
            options={PRODUCT_CATEGORIES}
            value={draft.category}
            label={(category) => t(`categories.${category}`)}
            onChange={(category) => change({ category })}
          />
          <Labelled label={t('dashboard.status')}>
            <Segments
              options={PRODUCT_STATUSES.map((value) => ({
                value,
                label: t(`productStatus.${value}`),
              }))}
              value={draft.status}
              onChange={(status) => change({ status })}
            />
          </Labelled>
        </Section>
        <Section>
          <Labelled label={t('dashboard.language')}>
            <LanguageSegments value={language} onChange={setLanguage} />
          </Labelled>
          <Field label={t('dashboard.titleLabel')} required maxLength={200} {...written('title')} />
          <Field label={t('dashboard.descriptionLabel')} multiline {...written('description')} />
          <Field label={t('dashboard.howItsMadeLabel')} multiline {...written('howItsMade')} />
          <Notice icon="info" text={t('dashboard.translateHint')} />
        </Section>
      </Page>
      <BottomBar>
        <Button
          style={{ flex: 1 }}
          title={t('common.save')}
          busy={busy}
          disabled={!complete}
          onPress={() => void save()}
        />
      </BottomBar>
    </FormPage>
  );
}
