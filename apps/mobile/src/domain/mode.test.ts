import { describe, expect, it } from 'vitest';
import { homeFor, modeFor } from './mode';

describe('where the app opens', () => {
  it('asks first what brings someone here', () => {
    expect(homeFor(null, undefined)).toBe('welcome');
  });

  it('shows the shop to buyers and to admins, whose panel is on the website', () => {
    expect(homeFor(modeFor('BUYER'), 'BUYER')).toBe('(tabs)');
    expect(homeFor(modeFor('ADMIN'), 'ADMIN')).toBe('(tabs)');
  });

  it('shows a cooperative its orders, unless its owner is out shopping', () => {
    expect(homeFor(modeFor('COOP_OWNER'), 'COOP_OWNER')).toBe('sell');
    expect(homeFor('buy', 'COOP_OWNER')).toBe('(tabs)');
  });

  it('never shows the pages of a cooperative to someone who has none', () => {
    expect(homeFor('sell', undefined)).toBe('(tabs)');
    expect(homeFor('sell', 'BUYER')).toBe('(tabs)');
  });
});
