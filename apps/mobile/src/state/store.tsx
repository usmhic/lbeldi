import {
  type Currency,
  DEFAULT_RATES,
  type ExchangeRates,
  type Locale,
  type UserDto,
  formatMoney,
  formatPrice,
  formatTotal,
  isLocale,
  isRtl,
  translate,
} from '@lbeldi/shared';
import { reloadAppAsync } from 'expo';
import { getLocales } from 'expo-localization';
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { I18nManager } from 'react-native';
import { api, ApiError } from '@/api';
import { type Home, type Mode, homeFor, modeFor } from '@/domain/mode';
import {
  type Prefs,
  forgetSession,
  loadCart,
  loadPrefs,
  loadToken,
  loadUser,
  saveCart,
  savePrefs,
  saveSession,
} from './saved';

export interface CartLine {
  productId: string;
  quantity: number;
  title: Record<string, string>;
  priceMad: number;
  cooperativeName: string;
  stock: number;
  /** First product photo, if any. */
  image?: string | null;
}

interface Store {
  ready: boolean;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  /** A price in the currency the buyer chose. */
  price: (amountMad: number) => string;
  /** What is really charged, always in dirhams. */
  charged: (amountMad: number) => string;
  /** The sum of many sales, in whole dirhams. */
  total: (amountMad: number) => string;
  /** Which payment provider the API uses: 'mock' in test mode, or a real gateway such as 'cmi'. */
  paymentProvider: string;
  token: string | null;
  user: UserDto | null;
  /**
   * Answers with where the app is at home now: the pages that go with the account, unless `stay` says
   * they came to finish something here.
   */
  signIn: (token: string, user: UserDto, options?: { stay?: boolean }) => Promise<Home>;
  signOut: () => Promise<void>;
  /** Which pages the app opens on, and the way to the others. */
  home: Home;
  setMode: (mode: Mode) => void;
  cart: CartLine[];
  addToCart: (line: CartLine) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

/**
 * Android measures a line that mixes Arabic and digits a hair too narrow and wraps the last dot of
 * "د.م.". It ignores a space at the end when it wraps, which leaves the room.
 */
const oneLine = (amount: string, locale: Locale) => (isRtl(locale) ? `${amount} ` : amount);

const StoreContext = createContext<Store | null>(null);

function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return isLocale(code) ? code : 'en';
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(() => ({
    locale: deviceLocale(),
    currency: 'MAD',
    mode: null,
  }));
  const [rates, setRates] = useState<ExchangeRates>(DEFAULT_RATES);
  const [paymentProvider, setPaymentProvider] = useState('mock');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserDto | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const saved = await loadPrefs();
        setPrefs((now) => ({ ...now, ...saved }));
        setCart(await loadCart());
        api
          .rates()
          .then((r) => {
            setRates(r.rates);
            setPaymentProvider(r.paymentProvider ?? 'mock');
          })
          .catch(() => undefined);
        const token = await loadToken();
        if (!token) return;
        const open = (user: UserDto) => {
          setToken(token);
          setUser(user);
          // They had an account before the app asked what brings them here.
          setPrefs((now) => ({ ...now, mode: now.mode ?? modeFor(user.role) }));
        };
        try {
          const me = await api.me(token);
          open(me);
          await saveSession(token, me);
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) {
            await forgetSession();
          } else {
            // No signal, or the server is down: they are still signed in, as they were last time.
            const known = await loadUser();
            if (known) open(known);
          }
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const { locale, currency, mode } = prefs;
  const home = homeFor(mode, user?.role);

  const change = useCallback(
    (some: Partial<Prefs>) => {
      const next = { ...prefs, ...some };
      setPrefs(next);
      return savePrefs(next);
    },
    [prefs],
  );

  const changeCart = useCallback((next: CartLine[]) => {
    setCart(next);
    void saveCart(next);
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      locale,
      setLocale: (next) => {
        const saved = change({ locale: next });
        // The layout direction is set when the app starts, so turn it around and start again.
        if (I18nManager.isRTL !== isRtl(next)) {
          I18nManager.allowRTL(isRtl(next));
          I18nManager.forceRTL(isRtl(next));
          void saved.then(() => reloadAppAsync('layout direction'));
        }
      },
      t: (key, values) => translate(locale, key, values),
      currency,
      setCurrency: (next) => void change({ currency: next }),
      price: (amountMad) => oneLine(formatPrice(amountMad, currency, locale, rates), locale),
      charged: (amountMad) => oneLine(formatMoney(amountMad, 'MAD', locale), locale),
      total: (amountMad) => oneLine(formatTotal(amountMad, locale), locale),
      paymentProvider,
      token,
      user,
      signIn: async (t, u, { stay = false } = {}) => {
        await saveSession(t, u);
        setToken(t);
        setUser(u);
        const next = stay ? mode : modeFor(u.role);
        void change({ mode: next });
        return homeFor(next, u.role);
      },
      signOut: async () => {
        await forgetSession();
        setToken(null);
        setUser(null);
        // A buyer keeps browsing. The pages of a cooperative need its owner, so the app asks again.
        if (home === 'sell') void change({ mode: null });
      },
      home,
      setMode: (next) => void change({ mode: next }),
      cart,
      addToCart: (line) => {
        const existing = cart.find((l) => l.productId === line.productId);
        changeCart(
          existing
            ? cart.map((l) =>
                l.productId === line.productId
                  ? { ...l, quantity: Math.min(l.quantity + line.quantity, l.stock) }
                  : l,
              )
            : [...cart, line],
        );
      },
      setQuantity: (productId, quantity) =>
        changeCart(
          quantity <= 0
            ? cart.filter((l) => l.productId !== productId)
            : cart.map((l) =>
                l.productId === productId ? { ...l, quantity: Math.min(quantity, l.stock) } : l,
              ),
        ),
      clearCart: () => changeCart([]),
    }),
    [
      ready,
      locale,
      currency,
      rates,
      paymentProvider,
      token,
      user,
      mode,
      home,
      cart,
      change,
      changeCart,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
