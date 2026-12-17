'use client';

import {
  type CooperativeDto,
  type Locale,
  ORDER_TRANSITIONS,
  type OrderDto,
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type ProductDto,
  type ProductInput,
  REGIONS,
  type Region,
  type StorySectionInput,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { LocalizedField } from '@/components/localized-field';
import { useSession } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { coopApi } from '@/lib/api';

type Tab = 'profile' | 'story' | 'products' | 'orders';

export default function DashboardPage() {
  const t = useTranslations();
  const { token, user, ready } = useSession();
  const [tab, setTab] = useState<Tab>('profile');
  const [coop, setCoop] = useState<CooperativeDto | null>(null);

  useEffect(() => {
    if (token && user?.role === 'COOP_OWNER') coopApi.get(token).then(setCoop);
  }, [token, user]);

  if (!ready) return <p>{t('common.loading')}</p>;
  if (!token || user?.role !== 'COOP_OWNER')
    return (
      <Link href="/login" className="btn">
        {t('nav.login')}
      </Link>
    );
  if (!coop) return <p>{t('common.loading')}</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-section">{coop.name}</h1>
        <Link href={`/cooperatives/${coop.slug}`} className="btn-ghost">
          {t('common.viewStory')}
        </Link>
      </div>
      {coop.status === 'PENDING' && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {t('dashboard.pendingBanner')}
        </p>
      )}
      {coop.status === 'REJECTED' && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-900">
          {t('dashboard.rejectedBanner', { note: coop.reviewNote ?? '' })}
        </p>
      )}
      <div className="flex gap-2 border-b border-line">
        {(['profile', 'story', 'products', 'orders'] as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === key ? 'border-clay text-clay' : 'border-transparent text-muted'}`}
          >
            {t(`dashboard.${key}`)}
          </button>
        ))}
      </div>
      {tab === 'profile' && <ProfileForm coop={coop} token={token} onSaved={setCoop} />}
      {tab === 'story' && <StoryForm coop={coop} token={token} onSaved={setCoop} />}
      {tab === 'products' && <Products token={token} />}
      {tab === 'orders' && <Orders token={token} />}
    </div>
  );
}

function SaveBar({ busy, saved }: { busy: boolean; saved: boolean }) {
  const t = useTranslations('common');
  return (
    <div className="flex items-center gap-3">
      <button type="submit" className="btn" disabled={busy}>
        {t('save')}
      </button>
      {saved && <span className="text-sm text-olive">{t('saved')}</span>}
    </div>
  );
}

function useSaver<T>(save: () => Promise<T>, onSaved: (value: T) => void) {
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      onSaved(await save());
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setBusy(false);
    }
  };
  return { busy, saved, error, run };
}

function ProfileForm({
  coop,
  token,
  onSaved,
}: {
  coop: CooperativeDto;
  token: string;
  onSaved: (c: CooperativeDto) => void;
}) {
  const t = useTranslations();
  const [form, setForm] = useState({
    name: coop.name,
    region: coop.region,
    city: coop.city ?? '',
    foundedYear: coop.foundedYear?.toString() ?? '',
    memberCount: coop.memberCount?.toString() ?? '',
    womenLed: coop.womenLed,
    logoUrl: coop.logoUrl ?? '',
    coverUrl: coop.coverUrl ?? '',
    contactEmail: coop.contactEmail ?? '',
    phone: coop.phone ?? '',
    certifications: coop.certifications.join(', '),
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });
  const { busy, saved, error, run } = useSaver(
    () =>
      coopApi.update(token, {
        name: form.name,
        region: form.region as Region,
        city: form.city,
        foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
        memberCount: form.memberCount ? Number(form.memberCount) : null,
        womenLed: form.womenLed,
        logoUrl: form.logoUrl || null,
        coverUrl: form.coverUrl || null,
        contactEmail: form.contactEmail || null,
        phone: form.phone || null,
        certifications: form.certifications
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSaved,
  );

  return (
    <form
      className="card grid gap-4 p-6 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      {error && <p className="text-sm text-red-700 md:col-span-2">{error}</p>}
      <div>
        <label className="label">{t('dashboard.name')}</label>
        <input className="input" value={form.name} onChange={set('name')} required />
      </div>
      <div>
        <label className="label">{t('auth.region')}</label>
        <select className="input" value={form.region} onChange={set('region')}>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {t(`regions.${r}`)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">{t('dashboard.city')}</label>
        <input className="input" value={form.city} onChange={set('city')} />
      </div>
      <div>
        <label className="label">{t('dashboard.foundedYear')}</label>
        <input
          className="input"
          type="number"
          value={form.foundedYear}
          onChange={set('foundedYear')}
        />
      </div>
      <div>
        <label className="label">{t('dashboard.memberCount')}</label>
        <input
          className="input"
          type="number"
          value={form.memberCount}
          onChange={set('memberCount')}
        />
      </div>
      <label className="flex items-center gap-2 self-end text-sm">
        <input
          type="checkbox"
          checked={form.womenLed}
          onChange={(e) => setForm({ ...form, womenLed: e.target.checked })}
        />
        {t('common.womenLed')}
      </label>
      <div>
        <label className="label">{t('dashboard.logoUrl')}</label>
        <input
          className="input"
          dir="ltr"
          type="url"
          value={form.logoUrl}
          onChange={set('logoUrl')}
        />
      </div>
      <div>
        <label className="label">{t('dashboard.coverUrl')}</label>
        <input
          className="input"
          dir="ltr"
          type="url"
          value={form.coverUrl}
          onChange={set('coverUrl')}
        />
      </div>
      <div>
        <label className="label">{t('auth.email')}</label>
        <input
          className="input"
          dir="ltr"
          type="email"
          value={form.contactEmail}
          onChange={set('contactEmail')}
        />
      </div>
      <div>
        <label className="label">{t('checkout.phone')}</label>
        <input className="input" dir="ltr" value={form.phone} onChange={set('phone')} />
      </div>
      <div className="md:col-span-2">
        <label className="label">{t('coop.certifications')}</label>
        <input className="input" value={form.certifications} onChange={set('certifications')} />
      </div>
      <div className="md:col-span-2">
        <SaveBar busy={busy} saved={saved} />
      </div>
    </form>
  );
}

function StoryForm({
  coop,
  token,
  onSaved,
}: {
  coop: CooperativeDto;
  token: string;
  onSaved: (c: CooperativeDto) => void;
}) {
  const t = useTranslations();
  const [tagline, setTagline] = useState(coop.tagline);
  const [story, setStory] = useState(coop.story);
  const [sections, setSections] = useState<StorySectionInput[]>(
    coop.storySections.map((s) => ({ title: s.title, body: s.body, imageUrl: s.imageUrl })),
  );
  const { busy, saved, error, run } = useSaver(
    () =>
      coopApi.update(token, {
        tagline,
        story,
        storySections: sections.map((s) => ({ ...s, imageUrl: s.imageUrl || null })),
      }),
    onSaved,
  );
  const update = (i: number, patch: Partial<StorySectionInput>) =>
    setSections(sections.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <p className="text-sm text-muted">{t('dashboard.translateHint')}</p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="card space-y-6 p-6">
        <LocalizedField label={t('dashboard.taglineLabel')} value={tagline} onChange={setTagline} />
        <LocalizedField
          label={t('dashboard.storyLabel')}
          value={story}
          onChange={setStory}
          multiline
        />
      </div>
      <h2 className="font-serif text-xl font-semibold">{t('dashboard.sections')}</h2>
      {sections.map((section, i) => (
        <div key={i} className="card space-y-4 p-6">
          <LocalizedField
            label={t('dashboard.sectionTitle')}
            value={section.title}
            onChange={(title) => update(i, { title })}
          />
          <LocalizedField
            label={t('dashboard.sectionBody')}
            value={section.body}
            onChange={(body) => update(i, { body })}
            multiline
          />
          <div>
            <label className="label">{t('dashboard.imageUrl')}</label>
            <input
              className="input"
              dir="ltr"
              type="url"
              value={section.imageUrl ?? ''}
              onChange={(e) => update(i, { imageUrl: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="text-sm text-red-700"
            onClick={() => setSections(sections.filter((_, j) => j !== i))}
          >
            {t('common.delete')}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn-ghost"
        onClick={() => setSections([...sections, { title: {}, body: {}, imageUrl: null }])}
      >
        {t('dashboard.addSection')}
      </button>
      <SaveBar busy={busy} saved={saved} />
    </form>
  );
}

const emptyProduct: ProductInput = {
  title: {},
  description: {},
  howItsMade: {},
  category: 'argan',
  priceMad: 10000,
  stock: 10,
  images: [],
  status: 'DRAFT',
};

function Products({ token }: { token: string }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [editing, setEditing] = useState<{ id?: string; data: ProductInput } | null>(null);
  const reload = useCallback(() => coopApi.products(token).then(setProducts), [token]);
  useEffect(() => void reload(), [reload]);

  if (editing) {
    return (
      <ProductEditor
        initial={editing.data}
        onCancel={() => setEditing(null)}
        onSave={async (data) => {
          if (editing.id) await coopApi.updateProduct(token, editing.id, data);
          else await coopApi.createProduct(token, data);
          setEditing(null);
          await reload();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <button type="button" className="btn" onClick={() => setEditing({ data: emptyProduct })}>
        {t('dashboard.newProduct')}
      </button>
      <div className="card divide-y divide-line">
        {products.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="flex-1">
              <p className="font-medium">{localize(p.title, locale)}</p>
              <p className="text-xs text-muted">
                {formatMoney(p.priceMad, 'MAD', locale)} · {t('dashboard.stock')}: {p.stock} ·{' '}
                {t(`productStatus.${p.status}`)}
              </p>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={() =>
                setEditing({
                  id: p.id,
                  data: {
                    title: p.title,
                    description: p.description,
                    howItsMade: p.howItsMade,
                    category: p.category,
                    priceMad: p.priceMad,
                    stock: p.stock,
                    weightGrams: p.weightGrams,
                    images: p.images,
                    status: p.status,
                  },
                })
              }
            >
              {t('common.edit')}
            </button>
            <button
              type="button"
              className="text-sm text-red-700"
              onClick={async () => {
                await coopApi.deleteProduct(token, p.id);
                await reload();
              }}
            >
              {t('common.delete')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: ProductInput;
  onSave: (p: ProductInput) => Promise<void>;
  onCancel: () => void;
}) {
  const t = useTranslations();
  const [p, setP] = useState(initial);
  const [price, setPrice] = useState((initial.priceMad / 100).toString());
  const [images, setImages] = useState(initial.images.join('\n'));
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="card space-y-5 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        try {
          await onSave({
            ...p,
            priceMad: Math.round(Number(price) * 100),
            images: images
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          });
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Error');
        }
      }}
    >
      <p className="text-sm text-muted">{t('dashboard.translateHint')}</p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <LocalizedField
        label={t('dashboard.titleLabel')}
        value={p.title}
        onChange={(title) => setP({ ...p, title })}
      />
      <LocalizedField
        label={t('dashboard.descriptionLabel')}
        value={p.description}
        onChange={(description) => setP({ ...p, description })}
        multiline
      />
      <LocalizedField
        label={t('dashboard.howItsMadeLabel')}
        value={p.howItsMade}
        onChange={(howItsMade) => setP({ ...p, howItsMade })}
        multiline
      />
      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="label">{t('product.category')}</label>
          <select
            className="input"
            value={p.category}
            onChange={(e) => setP({ ...p, category: e.target.value as ProductInput['category'] })}
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`categories.${c}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t('dashboard.priceMad')}</label>
          <input
            className="input"
            type="number"
            step="0.01"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">{t('dashboard.stock')}</label>
          <input
            className="input"
            type="number"
            min="0"
            value={p.stock}
            onChange={(e) => setP({ ...p, stock: Number(e.target.value) })}
            required
          />
        </div>
        <div>
          <label className="label">{t('dashboard.status')}</label>
          <select
            className="input"
            value={p.status}
            onChange={(e) => setP({ ...p, status: e.target.value as ProductInput['status'] })}
          >
            {PRODUCT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`productStatus.${s}`)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">{t('dashboard.imagesLabel')}</label>
        <textarea
          className="input"
          dir="ltr"
          rows={3}
          value={images}
          onChange={(e) => setImages(e.target.value)}
        />
      </div>
      <div className="flex gap-3">
        <button type="submit" className="btn">
          {t('common.save')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}

function Orders({ token }: { token: string }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [orders, setOrders] = useState<OrderDto[] | null>(null);
  const [tracking, setTracking] = useState<Record<string, string>>({});
  const reload = useCallback(() => coopApi.orders(token).then(setOrders), [token]);
  useEffect(() => void reload(), [reload]);

  if (!orders) return <p>{t('common.loading')}</p>;
  if (orders.length === 0) return <p className="text-muted">{t('dashboard.noOrders')}</p>;

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="card space-y-3 p-5">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-semibold">{order.reference}</p>
              <p className="text-xs text-muted">
                {order.buyer?.name} · {order.shippingAddress.city}, {order.shippingAddress.country}
              </p>
            </div>
            <span className="rounded-full bg-sand-dark px-3 py-1 text-xs font-medium">
              {t(`orderStatus.${order.status}`)}
            </span>
          </div>
          <ul className="text-sm">
            {order.items.map((i) => (
              <li key={i.productId}>
                {i.quantity} × {localize(i.title, locale)}
              </li>
            ))}
          </ul>
          <p className="text-sm font-semibold">{formatMoney(order.totalMad, 'MAD', locale)}</p>
          <div className="flex flex-wrap items-center gap-2">
            {ORDER_TRANSITIONS[order.status].includes('SHIPPED') && (
              <input
                className="input max-w-48"
                dir="ltr"
                placeholder={t('dashboard.trackingNumber')}
                value={tracking[order.id] ?? ''}
                onChange={(e) => setTracking({ ...tracking, [order.id]: e.target.value })}
              />
            )}
            {ORDER_TRANSITIONS[order.status].map((next) => (
              <button
                key={next}
                type="button"
                className={next === 'CANCELLED' ? 'btn-ghost text-red-700' : 'btn'}
                onClick={async () => {
                  await coopApi.updateOrder(token, order.id, {
                    status: next,
                    trackingNumber: tracking[order.id] || undefined,
                  });
                  await reload();
                }}
              >
                {t('dashboard.advanceTo', { status: t(`orderStatus.${next}`) })}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
