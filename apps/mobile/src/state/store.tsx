import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  type Currency,
  DEFAULT_RATES,
  type ExchangeRates,
  type Locale,
  type UserDto,
  formatMoney,
  formatPrice,
  isLocale,
  isRtl,
  translate,
} from '@lbeldi/shared';
import { reloadAppAsync } from 'expo';
import { getLocales } from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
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
  /** Which payment provider the API uses: 'mock' in test mode, or a real gateway such as 'cmi'. */
  paymentProvider: string;
  token: string | null;
  user: UserDto | null;
  signIn: (token: string, user: UserDto) => Promise<void>;
  signOut: () => Promise<void>;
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
const TOKEN_KEY = 'lbeldi_token';
const USER_KEY = 'lbeldi_user';
const PREFS_KEY = 'lbeldi_prefs';
const CART_KEY = 'lbeldi_cart';

/** The sign-in stays on this phone: it is in no backup, and only readable while it is unlocked. */
const keepSecret = (key: string, value: string) =>
  SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });

async function forgetSession(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode;
  return isLocale(code) ? code : 'en';
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [locale, setLocaleState] = useState<Locale>(deviceLocale);
  const [currency, setCurrencyState] = useState<Currency>('MAD');
  const [rates, setRates] = useState<ExchangeRates>(DEFAULT_RATES);
  const [paymentProvider, setPaymentProvider] = useState('mock');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserDto | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const prefs = JSON.parse((await AsyncStorage.getItem(PREFS_KEY)) ?? '{}') as {
          locale?: Locale;
          currency?: Currency;
        };
        if (prefs.locale) setLocaleState(prefs.locale);
        if (prefs.currency) setCurrencyState(prefs.currency);
        setCart(JSON.parse((await AsyncStorage.getItem(CART_KEY)) ?? '[]') as CartLine[]);
        api
          .rates()
          .then((r) => {
            setRates(r.rates);
            setPaymentProvider(r.paymentProvider ?? 'mock');
          })
          .catch(() => undefined);
        const saved = await SecureStore.getItemAsync(TOKEN_KEY);
        if (saved) {
          try {
            const me = await api.me(saved);
            setToken(saved);
            setUser(me);
            await keepSecret(USER_KEY, JSON.stringify(me));
          } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
              await forgetSession();
            } else {
              // No signal, or the server is down: they are still signed in, as they were last time.
              const known = await SecureStore.getItemAsync(USER_KEY);
              if (known) {
                setToken(saved);
                setUser(JSON.parse(known) as UserDto);
              }
            }
          }
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const savePrefs = useCallback(
    (next: { locale: Locale; currency: Currency }) =>
      AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next)).catch(() => undefined),
    [],
  );

  const saveCart = useCallback((next: CartLine[]) => {
    setCart(next);
    void AsyncStorage.setItem(CART_KEY, JSON.stringify(next));
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      locale,
      setLocale: (next) => {
        setLocaleState(next);
        const saved = savePrefs({ locale: next, currency });
        // The layout direction is set when the app starts, so turn it around and start again.
        if (I18nManager.isRTL !== isRtl(next)) {
          I18nManager.allowRTL(isRtl(next));
          I18nManager.forceRTL(isRtl(next));
          void saved.then(() => reloadAppAsync('layout direction'));
        }
      },
      t: (key, values) => translate(locale, key, values),
      currency,
      setCurrency: (next) => {
        setCurrencyState(next);
        void savePrefs({ locale, currency: next });
      },
      price: (amountMad) => oneLine(formatPrice(amountMad, currency, locale, rates), locale),
      charged: (amountMad) => oneLine(formatMoney(amountMad, 'MAD', locale), locale),
      paymentProvider,
      token,
      user,
      signIn: async (t, u) => {
        await keepSecret(TOKEN_KEY, t);
        await keepSecret(USER_KEY, JSON.stringify(u));
        setToken(t);
        setUser(u);
      },
      signOut: async () => {
        await forgetSession();
        setToken(null);
        setUser(null);
      },
      cart,
      addToCart: (line) => {
        const existing = cart.find((l) => l.productId === line.productId);
        saveCart(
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
        saveCart(
          quantity <= 0
            ? cart.filter((l) => l.productId !== productId)
            : cart.map((l) =>
                l.productId === productId ? { ...l, quantity: Math.min(quantity, l.stock) } : l,
              ),
        ),
      clearCart: () => saveCart([]),
    }),
    [ready, locale, currency, rates, paymentProvider, token, user, cart, savePrefs, saveCart],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
