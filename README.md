# shopee-tiktok-fee-math

Zero-dependency **JavaScript / TypeScript** formulas for real 2026 cross-border e-commerce & maker unit economics:

- **Shopee Malaysia (2026):** Commission + 3.5% txn + Free Shipping/Cashback/Live Xtra + **RM0.50 Platform Support Fee** + **8% SST on fees**
- **TikTok Shop (US / MY):** Referral + payment + flat fee + **creator affiliate cut (10–20%)** + return shrinkage + **break-even Ad ROAS**
- **1688 China Landed Cost:** RMB factory quote → FX spread → Sea/Air freight → **Malaysia 10% LVG / SG 9% GST / UK 20% VAT / US tariffs**
- **Bambu Lab 3D Print Profit:** `.gcode` metadata parser + AMS multicolor purge waste + failure buffer + Home vs Angled.io 48h POD breakeven

> **Interactive Web Calculators (Zero Login, 100% Browser-Local):**
> - **Shopee MY, TikTok Shop & 1688 Calculator:** https://mutafy-lab.github.io/profit/
> - **Bambu Lab `.gcode` & POD Profit Calculator:** https://mutafy-lab.github.io/3d-print/
> - **Bulk 1,000-SKU Offline CSV Margin Auditor:** https://mutafy-lab.github.io/pro-csv/
> - **Live JSON Fee Tables API:** https://mutafy-lab.github.io/api/fee-tables.json

## Quick Usage

```js
const {
  calc1688LandedCost,
  calcMarketplaceProfit,
  calc3DPrintProfit,
  parseGcodeMetadata,
} = require("shopee-tiktok-fee-math");

// 1688 China -> Malaysia (¥20 quote + RM 2.60 freight + 10% LVG)
const landed = calc1688LandedCost({
  rmbPrice: 20,
  fxRateToDest: 0.62,
  fxSpreadPct: 0,
  freightPerUnitDest: 2.60,
  dutyTaxPct: 10,
});
// -> { totalLandedDest: 16.5 }

// Shopee MY 2026 Order (RM 49.90 retail, RM 16.00 landed COGS)
const shopee = calcMarketplaceProfit({
  platform: "shopee_my",
  sellPrice: 49.90,
  cogs: 16.00,
  commissionPct: 7.5,
  txnFeePct: 3.5,
  programmePct: 5.5,
  affiliatePct: 0,
  flatSupportFee: 0.50,
  feeTaxPct: 8,
  shippingPackaging: 2.20,
  adSpendPerOrder: 5.00,
  returnRatePct: 4,
});
// -> totalMarketplaceFees: 9.43, netProfit: 16.86, netMarginPct: 33.79, breakEvenRoas: 2.28
```

## Guides & References
- [Shopee MY 2026 8% SST & RM0.50 Fee Breakdown](https://mutafy-lab.github.io/shopee-my/)
- [TikTok Shop Affiliate Break-Even ROAS Guide](https://mutafy-lab.github.io/tiktok-shop/)
- [1688 China Import Duty & Landed Cost Corridors](https://mutafy-lab.github.io/1688-landed-cost/)
- [MCP Server (`mutafy-mcp`)](https://github.com/Mutafy-Lab/mutafy-mcp)

## License
MIT © [Mutafy](https://mutafy-lab.github.io/)
