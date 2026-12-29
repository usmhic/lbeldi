import type { Role } from '@lbeldi/shared';

/** What someone uses the app for. The same account can do both; admins work on the website. */
export type Mode = 'buy' | 'sell';

/** The first screen: the tabs of buyers, those of sellers, or the question which of the two. */
export type Home = 'welcome' | '(tabs)' | 'sell';

export const modeFor = (role: Role): Mode => (role === 'COOP_OWNER' ? 'sell' : 'buy');

export function homeFor(mode: Mode | null, role: Role | undefined): Home {
  if (!mode) return 'welcome';
  return mode === 'sell' && role === 'COOP_OWNER' ? 'sell' : '(tabs)';
}
