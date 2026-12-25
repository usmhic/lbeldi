'use client';

import {
  type Currency,
  type ExchangeRates,
  type Locale,
  type UserDto,
  formatPrice,
} from '@lbeldi/shared';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, authApi } from '@/lib/api';
import { type CartLine, addLine, setQuantity } from '@/lib/cart';

interface Session {
  token: string | null;
  user: UserDto | null;
  ready: boolean;
  signIn: (token: string, user: UserDto) => void;
  signOut: () => void;
}

interface Shop {
  locale: Locale;
  /** "mock" means test mode: no real money moves. */
  paymentProvider: string;
  currency: Currency;
  rates: ExchangeRates;
  setCurrency: (currency: Currency) => void;
  price: (amountMad: number) => string;
  cart: CartLine[];
  addToCart: (line: CartLine) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const SessionContext = createContext<Session | null>(null);
const ShopContext = createContext<Shop | null>(null);

const TOKEN_KEY = 'lbeldi_token';
const CART_KEY = 'lbeldi_cart';

export function Providers({
  children,
  locale,
  currency: initialCurrency,
  rates,
  paymentProvider,
}: {
  children: ReactNode;
  locale: Locale;
  currency: Currency;
  rates: ExchangeRates;
  paymentProvider: string;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserDto | null>(null);
  const [ready, setReady] = useState(false);
  const [currency, setCurrencyState] = useState<Currency>(initialCurrency);
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    try {
      setCart(JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartLine[]);
    } catch {
      setCart([]);
    }
    if (!saved) {
      setReady(true);
      return;
    }
    authApi
      .me(saved)
      .then((me) => {
        setToken(saved);
        setUser(me);
      })
      .catch((error: unknown) => {
        // Only a refused token signs the visitor out; a network problem must not.
        if (error instanceof ApiError && error.status === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setReady(true));
  }, []);

  const persistCart = useCallback((next: CartLine[]) => {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }, []);

  const session = useMemo<Session>(
    () => ({
      token,
      user,
      ready,
      signIn: (t, u) => {
        localStorage.setItem(TOKEN_KEY, t);
        setToken(t);
        setUser(u);
      },
      signOut: () => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      },
    }),
    [token, user, ready],
  );

  const shop = useMemo<Shop>(
    () => ({
      locale,
      paymentProvider,
      currency,
      rates,
      setCurrency: (c) => {
        document.cookie = `lbeldi_currency=${c}; path=/; max-age=31536000; samesite=lax`;
        setCurrencyState(c);
      },
      price: (amountMad) => formatPrice(amountMad, currency, locale, rates),
      cart,
      addToCart: (line) => persistCart(addLine(cart, line)),
      updateQuantity: (id, q) => persistCart(setQuantity(cart, id, q)),
      clearCart: () => persistCart([]),
    }),
    [locale, paymentProvider, currency, rates, cart, persistCart],
  );

  return (
    <SessionContext.Provider value={session}>
      <ShopContext.Provider value={shop}>{children}</ShopContext.Provider>
    </SessionContext.Provider>
  );
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside Providers');
  return ctx;
}

export function useShop(): Shop {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside Providers');
  return ctx;
}

/** Price in the buyer's display currency. Server-rendered as MAD-converted text, then kept in sync. */
export function Price({ amountMad, className }: { amountMad: number; className?: string }) {
  const { price } = useShop();
  return <span className={className}>{price(amountMad)}</span>;
}
