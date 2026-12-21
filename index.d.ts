export function calc1688LandedCost(opts: {
  rmbPrice?: number;
  fxRateToDest?: number;
  fxSpreadPct?: number;
  freightPerUnitDest?: number;
  dutyTaxPct?: number;
  localHandlingDest?: number;
}): {
  fobDest: number;
  freightDest: number;
  dutyTaxDest: number;
  localHandlingDest: number;
  totalLandedDest: number;
};

export function calcMarketplaceProfit(opts: {
  platform?: string;
  sellPrice: number;
  cogs: number;
  commissionPct?: number;
  txnFeePct?: number;
  programmePct?: number;
  affiliatePct?: number;
  flatSupportFee?: number;
  feeTaxPct?: number;
  shippingPackaging?: number;
  adSpendPerOrder?: number;
  returnRatePct?: number;
}): {
  platform: string;
  sellPrice: number;
  cogs: number;
  commissionFee: number;
  txnFee: number;
  programmeFee: number;
  flatSupportFee: number;
  sstOnFees: number;
  affiliateFee: number;
  totalMarketplaceFees: number;
  shippingPackaging: number;
  adSpendPerOrder: number;
  returnLossPerOrder: number;
  totalCosts: number;
  netProfit: number;
  netMarginPct: number;
  breakEvenRoas: number | null;
  minPrice20Pct: number | null;
};

export function calc3DPrintProfit(opts: {
  modelGrams?: number;
  amsPurgeGrams?: number;
  spoolPricePerKg?: number;
  printHours?: number;
  printerWatts?: number;
  kwhRate?: number;
  machineHourlyDep?: number;
  failRatePct?: number;
  packagingShipping?: number;
  sellPrice?: number;
  channelFeePct?: number;
  channelFixedFee?: number;
  angledPodUnitCost?: number;
}): {
  totalGrams: number;
  filamentCost: number;
  electricityCost: number;
  depreciationCost: number;
  rawPrintCost: number;
  failureAdjustedPrintCost: number;
  channelFees: number;
  homeTotalCost: number;
  homeNetProfit: number;
  homeMarginPct: number;
  podTotalCost: number;
  podNetProfit: number;
  podMarginPct: number;
  betterFulfillment: string;
};

export function parseGcodeMetadata(text: string): {
  grams: number | null;
  hours: number | null;
};
