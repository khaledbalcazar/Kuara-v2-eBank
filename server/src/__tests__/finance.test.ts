import { describe, expect, it } from 'vitest';
import { cuotaFrancesa, interesPlazoFijo } from '../lib/finance.js';

describe('cuotaFrancesa', () => {
  it('computes an equal-installment payment for a standard rate', () => {
    expect(cuotaFrancesa(1000000, 24, 12)).toBeGreaterThan(0);
    expect(cuotaFrancesa(1000000, 24, 12)).toBeLessThan(1000000);
  });

  it('falls back to a straight split when the rate is zero', () => {
    expect(cuotaFrancesa(1200000, 0, 12)).toBe(100000);
  });
});

describe('interesPlazoFijo', () => {
  it('computes simple interest proportional to days', () => {
    expect(interesPlazoFijo(1000000, 12, 365)).toBe(120000);
    expect(interesPlazoFijo(1000000, 12, 0)).toBe(0);
  });
});
