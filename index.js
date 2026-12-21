/**
 * Pure deterministic fee, landed-cost, and 3D-print profit math engine.
 * Shared across browser UI and Node/Python automated verification tests.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.MutafyMath = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  /**
   * 1688 China -> Destination Landed Cost Calculator.
   * Converts RMB factory price + FX spread + Sea/Air freight + Destination duty/LVG/VAT.
   */
  function calc1688LandedCost(opts) {
    const rmbPrice = Math.max(0, Number(opts.rmbPrice ?? 0));
    const fxRateToDest = Math.max(0.0001, Number(opts.fxRateToDest ?? 0.62)); // e.g., 1 RMB -> 0.62 MYR
    const fxSpreadPct = Math.max(0, Number(opts.fxSpreadPct ?? 1.5)) / 100;
    const freightPerUnitDest = Math.max(0, Number(opts.freightPerUnitDest ?? 0));
    const dutyTaxPct = Math.max(0, Number(opts.dutyTaxPct ?? 10)) / 100; // e.g. MY 10% LVG / UK 20% VAT
    const localHandlingDest = Math.max(0, Number(opts.localHandlingDest ?? 0));

    const effectiveFx = fxRateToDest * (1 + fxSpreadPct);
    const fobDest = rmbPrice * effectiveFx;
    const cifDest = fobDest + freightPerUnitDest;
    const dutyTaxDest = cifDest * dutyTaxPct;
    const totalLandedDest = cifDest + dutyTaxDest + localHandlingDest;

    return {
      fobDest: round2(fobDest),
      freightDest: round2(freightPerUnitDest),
      dutyTaxDest: round2(dutyTaxDest),
      localHandlingDest: round2(localHandlingDest),
      totalLandedDest: round2(totalLandedDest),
    };
  }

  /**
   * Unified Marketplace True Net Profit Calculator.
   * Supports Shopee MY (8% SST on platform fees + RM0.50 Platform Support Fee),
   * TikTok Shop (Affiliate creator % + ad spend + return shrinkage), and Lazada.
   */
  function calcMarketplaceProfit(opts) {
    const platform = String(opts.platform || "shopee_my");
    const sellPrice = Math.max(0.01, Number(opts.sellPrice || 0));
    const cogs = Math.max(0, Number(opts.cogs || 0));
    const commissionPct = Math.max(0, Number(opts.commissionPct || 0)) / 100;
    const txnFeePct = Math.max(0, Number(opts.txnFeePct || 0)) / 100;
    const programmePct = Math.max(0, Number(opts.programmePct || 0)) / 100; // Free shipping / Cashback / Live Xtra
    const affiliatePct = Math.max(0, Number(opts.affiliatePct || 0)) / 100;
    const flatSupportFee = Math.max(0, Number(opts.flatSupportFee || 0)); // e.g. RM0.50 Shopee MY support fee
    const feeTaxPct = Math.max(0, Number(opts.feeTaxPct || 0)) / 100; // e.g. 8% SST on marketplace fees in MY
    const shippingPackaging = Math.max(0, Number(opts.shippingPackaging || 0));
    const adSpendPerOrder = Math.max(0, Number(opts.adSpendPerOrder || 0));
    const returnRatePct = Math.min(95, Math.max(0, Number(opts.returnRatePct || 0))) / 100;

    const commissionFee = sellPrice * commissionPct;
    const txnFee = sellPrice * txnFeePct;
    const programmeFee = sellPrice * programmePct;
    const affiliateFee = sellPrice * affiliatePct;
    const basePlatformFees = commissionFee + txnFee + programmeFee + flatSupportFee;
    const sstOnFees = basePlatformFees * feeTaxPct;
    const totalMarketplaceFees = basePlatformFees + sstOnFees + affiliateFee;

    // Expected return shrinkage: lost packaging + outward shipping + partial COGS write-off (50% non-resellable avg)
    const returnLossPerOrder = (shippingPackaging + cogs * 0.5) * returnRatePct;

    const totalCosts = cogs + totalMarketplaceFees + shippingPackaging + adSpendPerOrder + returnLossPerOrder;
    const netProfit = sellPrice - totalCosts;
    const netMarginPct = (netProfit / sellPrice) * 100;
    const profitBeforeAds = netProfit + adSpendPerOrder;
    const breakEvenRoas = profitBeforeAds > 0 ? sellPrice / profitBeforeAds : Infinity;

    // Solve minimum sell price for target 20% net margin
    const varRate = (commissionPct + txnFeePct + programmePct) * (1 + feeTaxPct) + affiliatePct;
    const fixedPerOrder = cogs + flatSupportFee * (1 + feeTaxPct) + shippingPackaging + adSpendPerOrder + returnLossPerOrder;
    const minPrice20Pct = (1 - varRate - 0.20) > 0.05 ? fixedPerOrder / (1 - varRate - 0.20) : Infinity;

    return {
      platform,
      sellPrice: round2(sellPrice),
      cogs: round2(cogs),
      commissionFee: round2(commissionFee),
      txnFee: round2(txnFee),
      programmeFee: round2(programmeFee),
      flatSupportFee: round2(flatSupportFee),
      sstOnFees: round2(sstOnFees),
      affiliateFee: round2(affiliateFee),
      totalMarketplaceFees: round2(totalMarketplaceFees),
      shippingPackaging: round2(shippingPackaging),
      adSpendPerOrder: round2(adSpendPerOrder),
      returnLossPerOrder: round2(returnLossPerOrder),
      totalCosts: round2(totalCosts),
      netProfit: round2(netProfit),
      netMarginPct: round2(netMarginPct),
      breakEvenRoas: Number.isFinite(breakEvenRoas) ? round2(breakEvenRoas) : null,
      minPrice20Pct: Number.isFinite(minPrice20Pct) ? round2(minPrice20Pct) : null,
    };
  }

  /**
   * Bambu Lab 3D Print Cost + Etsy/TikTok Fee + Print-at-Home vs Angled.io POD Breakeven.
   */
  function calc3DPrintProfit(opts) {
    const modelGrams = Math.max(0, Number(opts.modelGrams ?? 0));
    const amsPurgeGrams = Math.max(0, Number(opts.amsPurgeGrams ?? 0));
    const spoolPricePerKg = Math.max(0, Number(opts.spoolPricePerKg ?? 20));
    const printHours = Math.max(0, Number(opts.printHours ?? 0));
    const printerWatts = Math.max(0, Number(opts.printerWatts ?? 120));
    const kwhRate = Math.max(0, Number(opts.kwhRate ?? 0.15));
    const machineHourlyDep = Math.max(0, Number(opts.machineHourlyDep ?? 0.35));
    const failRatePct = Math.min(80, Math.max(0, Number(opts.failRatePct ?? 12))) / 100;
    const packagingShipping = Math.max(0, Number(opts.packagingShipping ?? 4.5));
    const sellPrice = Math.max(0.01, Number(opts.sellPrice ?? 24.99));
    const channelFeePct = Math.max(0, Number(opts.channelFeePct ?? 9.5)) / 100; // Etsy 6.5% + 3% payment
    const channelFixedFee = Math.max(0, Number(opts.channelFixedFee ?? 0.45)); // $0.20 listing + $0.25 txn
    const angledPodUnitCost = Math.max(0, Number(opts.angledPodUnitCost ?? 8.5));

    const totalGrams = modelGrams + amsPurgeGrams;
    const filamentCost = (totalGrams / 1000) * spoolPricePerKg;
    const electricityCost = (printerWatts / 1000) * printHours * kwhRate;
    const depreciationCost = printHours * machineHourlyDep;
    const rawPrintCost = filamentCost + electricityCost + depreciationCost;
    const failureAdjustedPrintCost = rawPrintCost / Math.max(0.1, 1 - failRatePct);

    const channelFees = sellPrice * channelFeePct + channelFixedFee;
    const homeTotalCost = failureAdjustedPrintCost + packagingShipping + channelFees;
    const homeNetProfit = sellPrice - homeTotalCost;
    const homeMarginPct = (homeNetProfit / sellPrice) * 100;

    const podTotalCost = angledPodUnitCost + channelFees; // Angled.io handles print + pack + ship
    const podNetProfit = sellPrice - podTotalCost;
    const podMarginPct = (podNetProfit / sellPrice) * 100;

    return {
      totalGrams: round2(totalGrams),
      filamentCost: round2(filamentCost),
      electricityCost: round2(electricityCost),
      depreciationCost: round2(depreciationCost),
      rawPrintCost: round2(rawPrintCost),
      failureAdjustedPrintCost: round2(failureAdjustedPrintCost),
      channelFees: round2(channelFees),
      homeTotalCost: round2(homeTotalCost),
      homeNetProfit: round2(homeNetProfit),
      homeMarginPct: round2(homeMarginPct),
      podTotalCost: round2(podTotalCost),
      podNetProfit: round2(podNetProfit),
      podMarginPct: round2(podMarginPct),
      betterFulfillment: podNetProfit >= homeNetProfit ? "Angled.io POD (Zero Labor)" : "Print at Home",
    };
  }

  /**
   * Parse standard Bambu Studio / OrcaSlicer / PrusaSlicer G-code comments for grams & print hours.
   */
  function parseGcodeMetadata(text) {
    const s = String(text || "");
    let grams = null;
    let hours = null;

    const gMatch = s.match(/total\s+filament\s+used\s*\[g\]\s*=\s*([0-9.]+)/i) ||
                   s.match(/filament\s+used\s*\[g\]\s*=\s*([0-9.]+)/i);
    if (gMatch) grams = Number(gMatch[1]);

    const tMatch = s.match(/estimated\s+printing\s+time[^=]*=\s*([^\n\r]+)/i);
    if (tMatch) {
      const tStr = tMatch[1];
      const h = (tStr.match(/(\d+)\s*h/i) || [0, 0])[1];
      const m = (tStr.match(/(\d+)\s*m/i) || [0, 0])[1];
      const sec = (tStr.match(/(\d+)\s*s/i) || [0, 0])[1];
      hours = round2(Number(h) + Number(m) / 60 + Number(sec) / 3600);
    }
    return { grams, hours };
  }

  return {
    round2,
    calc1688LandedCost,
    calcMarketplaceProfit,
    calc3DPrintProfit,
    parseGcodeMetadata,
  };
});
