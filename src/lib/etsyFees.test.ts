import { describe, expect, it } from 'vitest';
import fixtures from '../../specs/fee-fixtures.json';
import { calculateEtsyFees, requiredListingPriceForMargin, requiredListingPriceForProfit } from './etsyFees';

type Fixture = (typeof fixtures.fixtures)[number];

const moneyKeys = [
  'discounted_item_subtotal',
  'fee_base',
  'payment_processing_base',
  'listing_fee',
  'transaction_fee',
  'payment_processing_fee',
  'offsite_ads_fee',
  'total_fees',
  'total_costs',
  'net_profit'
] as const;

describe('calculateEtsyFees', () => {
  it.each(fixtures.fixtures.map((fixture: Fixture) => [fixture.id, fixture]))(
    'matches fixture %s',
    (_id, fixture) => {
      const result = calculateEtsyFees(fixture.input);

      for (const key of moneyKeys) {
        expect(result[key], key).toBe(fixture.expected[key]);
      }

      expect(result.net_margin).toBe(fixture.expected.net_margin);
    }
  );
});

describe('required listing price solvers', () => {
  it('finds a listing price that reaches each fixture target profit', () => {
    for (const fixture of fixtures.fixtures) {
      const solved = requiredListingPriceForProfit(fixture.input, fixture.expected.net_profit);
      const verification = calculateEtsyFees({ ...fixture.input, listing_price: solved.required_listing_price });

      expect(verification.net_profit, fixture.id).toBeGreaterThanOrEqual(fixture.expected.net_profit);
      expect(solved.required_listing_price, fixture.id).toBeLessThanOrEqual(fixture.input.listing_price);
      expect(solved.offsite_ads_cap_applied).toBe(fixture.expected.offsite_ads_fee >= fixture.input.offsite_ads_fee_cap);
    }
  });

  it('finds the minimum price that pays entered target wage at break-even profit', () => {
    const fixture = fixtures.fixtures.find((candidate: Fixture) => candidate.id === 'us_buyer_pays_shipping');
    if (!fixture) throw new Error('fixture missing');

    const solved = requiredListingPriceForProfit(fixture.input, 0);
    const verification = calculateEtsyFees({ ...fixture.input, listing_price: solved.required_listing_price });

    expect(verification.net_profit).toBeGreaterThanOrEqual(0);
    expect(verification.effective_hourly_wage).toBeGreaterThanOrEqual(fixture.input.target_hourly_wage);
    expect(solved.required_listing_price).toBeLessThan(35);
  });

  it('finds a listing price that reaches each fixture target margin', () => {
    for (const fixture of fixtures.fixtures) {
      const solved = requiredListingPriceForMargin(fixture.input, fixture.expected.net_margin);
      const verification = calculateEtsyFees({ ...fixture.input, listing_price: solved.required_listing_price });

      expect(verification.net_margin, fixture.id).toBeGreaterThanOrEqual(fixture.expected.net_margin);
      expect(solved.required_listing_price, fixture.id).toBeLessThanOrEqual(fixture.input.listing_price);
    }
  });
});

describe('input validation', () => {
  it('rejects negative money fields before producing misleading output', () => {
    expect(() => calculateEtsyFees({ ...fixtures.fixtures[0].input, material_cost: -1 })).toThrow(/material cost/i);
  });

  it('rejects rates at or above 100%', () => {
    expect(() => calculateEtsyFees({ ...fixtures.fixtures[0].input, transaction_fee_rate: 1 })).toThrow(/transaction fee rate/i);
  });
});
