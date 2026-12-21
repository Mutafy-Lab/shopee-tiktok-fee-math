const assert = require("assert");
const m = require("./index.js");

const landed = m.calc1688LandedCost({ rmbPrice: 20, fxRateToDest: 0.62, fxSpreadPct: 0, freightPerUnitDest: 2.6, dutyTaxPct: 10 });
assert.strictEqual(landed.totalLandedDest, 16.5);

const shopee = m.calcMarketplaceProfit({
  platform: "shopee_my", sellPrice: 100, cogs: 40,
  commissionPct: 7.5, txnFeePct: 3.5, programmePct: 5.5,
  affiliatePct: 0, flatSupportFee: 0.5, feeTaxPct: 8,
  shippingPackaging: 2, adSpendPerOrder: 5, returnRatePct: 0
});
assert.strictEqual(shopee.sstOnFees, 1.36);
assert.strictEqual(shopee.totalMarketplaceFees, 18.36);
assert.strictEqual(shopee.netProfit, 34.64);

const print = m.calc3DPrintProfit({
  modelGrams: 80, amsPurgeGrams: 20, spoolPricePerKg: 20,
  printHours: 2, printerWatts: 100, kwhRate: 0.2, machineHourlyDep: 0.3,
  failRatePct: 0, packagingShipping: 5, sellPrice: 25,
  channelFeePct: 10, channelFixedFee: 0.5, angledPodUnitCost: 8
});
assert.strictEqual(print.homeNetProfit, 14.36);
assert.strictEqual(print.podNetProfit, 14.0);

console.log("ALL_FEE_MATH_TESTS_PASSED");
