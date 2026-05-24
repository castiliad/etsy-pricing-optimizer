export type EtsyFeeInput = {
  preset?: string;
  quantity: number;
  listing_price: number;
  discount_rate: number;
  shipping_charged_to_buyer: number;
  gift_wrap_charged_to_buyer?: number;
  sales_tax_collected?: number;
  material_cost: number;
  packaging_cost: number;
  labor_hours: number;
  target_hourly_wage: number;
  actual_shipping_cost: number;
  listing_fee: number;
  transaction_fee_rate: number;
  payment_processing_rate: number;
  payment_processing_fixed_fee: number;
  offsite_ads_attributed: boolean;
  offsite_ads_rate: number;
  offsite_ads_fee_cap: number;
};

export type EtsyFeeResult = {
  discounted_item_subtotal: number;
  fee_base: number;
  payment_processing_base: number;
  listing_fee: number;
  transaction_fee: number;
  payment_processing_fee: number;
  offsite_ads_fee: number;
  total_fees: number;
  labor_cost: number;
  total_costs: number;
  net_profit: number;
  net_margin: number;
  effective_hourly_wage: number;
};

export type RequiredPriceResult = {
  required_listing_price: number;
  required_fee_base: number;
  offsite_ads_cap_applied: boolean;
};

const roundTo = (value: number, decimals: number) => {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

const money = (value: number) => roundTo(value, 2);
const margin = (value: number) => roundTo(value, 4);

const giftWrap = (input: EtsyFeeInput) => input.gift_wrap_charged_to_buyer ?? 0;
const salesTax = (input: EtsyFeeInput) => input.sales_tax_collected ?? 0;

export function calculateEtsyFees(input: EtsyFeeInput): EtsyFeeResult {
  validateInput(input);

  const discountedItemSubtotal = money(input.listing_price * (1 - input.discount_rate) * input.quantity);
  const feeBase = money(discountedItemSubtotal + input.shipping_charged_to_buyer + giftWrap(input));
  const paymentProcessingBase = money(feeBase + salesTax(input));

  const listingFeeTotal = money(input.listing_fee * input.quantity);
  const transactionFee = money(input.transaction_fee_rate * feeBase);
  const paymentProcessingFee = money(input.payment_processing_rate * paymentProcessingBase + input.payment_processing_fixed_fee);
  const rawOffsiteAdsFee = input.offsite_ads_attributed ? input.offsite_ads_rate * feeBase : 0;
  const offsiteAdsFee = money(Math.min(rawOffsiteAdsFee, input.offsite_ads_fee_cap));
  const totalFees = money(listingFeeTotal + transactionFee + paymentProcessingFee + offsiteAdsFee);

  const laborCost = money(input.labor_hours * input.target_hourly_wage);
  const totalCosts = money(input.material_cost + input.packaging_cost + laborCost + input.actual_shipping_cost);
  const netProfit = money(feeBase - totalFees - totalCosts);
  const netMargin = feeBase === 0 ? 0 : margin(netProfit / feeBase);
  const effectiveHourlyWage = input.labor_hours === 0 ? 0 : money((feeBase - totalFees - input.material_cost - input.packaging_cost - input.actual_shipping_cost) / input.labor_hours);

  return {
    discounted_item_subtotal: discountedItemSubtotal,
    fee_base: feeBase,
    payment_processing_base: paymentProcessingBase,
    listing_fee: listingFeeTotal,
    transaction_fee: transactionFee,
    payment_processing_fee: paymentProcessingFee,
    offsite_ads_fee: offsiteAdsFee,
    total_fees: totalFees,
    labor_cost: laborCost,
    total_costs: totalCosts,
    net_profit: netProfit,
    net_margin: netMargin,
    effective_hourly_wage: effectiveHourlyWage
  };
}

export function requiredListingPriceForProfit(input: EtsyFeeInput, targetNetProfit: number): RequiredPriceResult {
  validateInput(input);
  const fixedCosts = fixedCostTerms(input);
  const adRate = input.offsite_ads_attributed ? input.offsite_ads_rate : 0;
  const percentRateWithAds = input.transaction_fee_rate + input.payment_processing_rate + adRate;

  const uncappedFeeBase = solveFeeBase(targetNetProfit + input.payment_processing_rate * salesTax(input) + fixedCosts, 1 - percentRateWithAds);
  const capWouldApply = input.offsite_ads_attributed && adRate > 0 && adRate * uncappedFeeBase >= input.offsite_ads_fee_cap;

  const requiredFeeBase = capWouldApply
    ? solveFeeBase(
        targetNetProfit + input.payment_processing_rate * salesTax(input) + fixedCosts + input.offsite_ads_fee_cap,
        1 - input.transaction_fee_rate - input.payment_processing_rate
      )
    : uncappedFeeBase;

  return refineRequiredPrice(input, requiredFeeBase, capWouldApply, (result) => result.net_profit >= targetNetProfit);
}

export function requiredListingPriceForMargin(input: EtsyFeeInput, targetMargin: number): RequiredPriceResult {
  validateInput(input);
  const fixedCosts = fixedCostTerms(input);
  const adRate = input.offsite_ads_attributed ? input.offsite_ads_rate : 0;
  const percentRateWithAds = input.transaction_fee_rate + input.payment_processing_rate + adRate;

  const uncappedFeeBase = solveFeeBase(input.payment_processing_rate * salesTax(input) + fixedCosts, 1 - percentRateWithAds - targetMargin);
  const capWouldApply = input.offsite_ads_attributed && adRate > 0 && adRate * uncappedFeeBase >= input.offsite_ads_fee_cap;

  const requiredFeeBase = capWouldApply
    ? solveFeeBase(
        input.payment_processing_rate * salesTax(input) + fixedCosts + input.offsite_ads_fee_cap,
        1 - input.transaction_fee_rate - input.payment_processing_rate - targetMargin
      )
    : uncappedFeeBase;

  return refineRequiredPrice(input, requiredFeeBase, capWouldApply, (result) => result.net_margin >= targetMargin);
}

function fixedCostTerms(input: EtsyFeeInput) {
  return input.listing_fee * input.quantity + input.payment_processing_fixed_fee + input.material_cost + input.packaging_cost + input.labor_hours * input.target_hourly_wage + input.actual_shipping_cost;
}

function solveFeeBase(numerator: number, denominator: number) {
  if (denominator <= 0) {
    throw new Error('Cannot solve required price because the target exceeds available revenue after percentage fees.');
  }
  return numerator / denominator;
}

function requiredPriceFromFeeBase(input: EtsyFeeInput, requiredFeeBase: number, offsiteAdsCapApplied: boolean): RequiredPriceResult {
  const discountedQuantity = (1 - input.discount_rate) * input.quantity;
  if (discountedQuantity <= 0) {
    throw new Error('Cannot solve required price when discount rate is 100% or quantity is zero.');
  }

  return {
    required_listing_price: money((requiredFeeBase - input.shipping_charged_to_buyer - giftWrap(input)) / discountedQuantity),
    required_fee_base: money(requiredFeeBase),
    offsite_ads_cap_applied: offsiteAdsCapApplied
  };
}

function refineRequiredPrice(
  input: EtsyFeeInput,
  requiredFeeBase: number,
  offsiteAdsCapApplied: boolean,
  meetsTarget: (result: EtsyFeeResult) => boolean
): RequiredPriceResult {
  const initial = requiredPriceFromFeeBase(input, requiredFeeBase, offsiteAdsCapApplied);
  let priceInCents = Math.max(0, Math.floor(initial.required_listing_price * 100) - 5);

  for (let attempts = 0; attempts < 2000; attempts += 1) {
    const candidatePrice = priceInCents / 100;
    const result = calculateEtsyFees({ ...input, listing_price: candidatePrice });
    if (meetsTarget(result)) {
      const feeBase = result.fee_base;
      const adRate = input.offsite_ads_attributed ? input.offsite_ads_rate : 0;
      return {
        required_listing_price: money(candidatePrice),
        required_fee_base: feeBase,
        offsite_ads_cap_applied: input.offsite_ads_attributed && adRate > 0 && adRate * feeBase >= input.offsite_ads_fee_cap
      };
    }
    priceInCents += 1;
  }

  return initial;
}

function validateInput(input: EtsyFeeInput) {
  assertFiniteNonNegative('quantity', input.quantity);
  if (input.quantity <= 0) throw new Error('Quantity must be greater than zero.');
  assertRate('discount rate', input.discount_rate, false);

  assertFiniteNonNegative('listing price', input.listing_price);
  assertFiniteNonNegative('buyer-paid shipping', input.shipping_charged_to_buyer);
  assertFiniteNonNegative('buyer-paid gift wrap', giftWrap(input));
  assertFiniteNonNegative('sales tax collected', salesTax(input));
  assertFiniteNonNegative('material cost', input.material_cost);
  assertFiniteNonNegative('packaging cost', input.packaging_cost);
  assertFiniteNonNegative('labor hours', input.labor_hours);
  assertFiniteNonNegative('target hourly wage', input.target_hourly_wage);
  assertFiniteNonNegative('actual shipping cost', input.actual_shipping_cost);
  assertFiniteNonNegative('listing fee', input.listing_fee);
  assertFiniteNonNegative('payment fixed fee', input.payment_processing_fixed_fee);
  assertFiniteNonNegative('offsite ads fee cap', input.offsite_ads_fee_cap);

  assertRate('transaction fee rate', input.transaction_fee_rate);
  assertRate('payment processing rate', input.payment_processing_rate);
  assertRate('offsite ads rate', input.offsite_ads_rate);
}

function assertFiniteNonNegative(label: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a finite non-negative number.`);
  }
}

function assertRate(label: string, value: number, allowOne = false) {
  assertFiniteNonNegative(label, value);
  if (allowOne ? value > 1 : value >= 1) {
    throw new Error(`${label} must be ${allowOne ? 'at most' : 'less than'} 1.`);
  }
}
