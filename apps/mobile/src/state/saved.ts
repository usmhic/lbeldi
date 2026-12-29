import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Currency, Locale, UserDto } from '@lbeldi/shared';
import * as SecureStore from 'expo-secure-store';
import type { Mode } from '@/domain/mode';
import type { CartLine } from './store';

const TOKEN_KEY = 'lbeldi_token';
const USER_KEY = 'lbeldi_user';
const PREFS_KEY = 'lbeldi_prefs';
const CART_KEY = 'lbeldi_cart';

export interface Prefs {
  locale: Locale;
  currency: Currency;
  /** Nothing until the first screen has asked. */
  mode: Mode | null;
}

export const loadPrefs = async () =>
  JSON.parse((await AsyncStorage.getItem(PREFS_KEY)) ?? '{}') as Partial<Prefs>;
export const savePrefs = (prefs: Prefs) =>
  AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs)).catch(() => undefined);

export const loadCart = async () =>
  JSON.parse((await AsyncStorage.getItem(CART_KEY)) ?? '[]') as CartLine[];
export const saveCart = (cart: CartLine[]) => AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));

/** The sign-in stays on this phone: it is in no backup, and only readable while it is unlocked. */
const keepSecret = (key: string, value: string) =>
  SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });

export const loadToken = () => SecureStore.getItemAsync(TOKEN_KEY);

/** Who was signed in last time, for when the server cannot be asked. */
export async function loadUser(): Promise<UserDto | null> {
  return JSON.parse((await SecureStore.getItemAsync(USER_KEY)) ?? 'null') as UserDto | null;
}

export async function saveSession(token: string, user: UserDto): Promise<void> {
  await keepSecret(TOKEN_KEY, token);
  await keepSecret(USER_KEY, JSON.stringify(user));
}

export async function forgetSession(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}
