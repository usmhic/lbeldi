import { describe, expect, it } from 'vitest';
import { niceCeiling } from './sales-chart';

describe('niceCeiling', () => {
  it('rounds the top of the chart up to a number that is easy to halve', () => {
    expect([0, 0.4, 7, 95, 1800, 6400].map(niceCeiling)).toEqual([1, 0.5, 10, 100, 2000, 10000]);
  });
});
