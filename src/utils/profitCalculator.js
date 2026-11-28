import { FX_FEE_RATE, USD_TO_CAD_RATE } from "../config/settings.js";

export function calculateProfit(shares, purchasePrice, sellingPrice) {
  const purchaseCostUsd = shares * purchasePrice;
  const saleValueUsd = shares * sellingPrice;
  const grossProfitUsd = saleValueUsd - purchaseCostUsd;
  const convertedProfitCad = grossProfitUsd * USD_TO_CAD_RATE;
  const finalProfitCad = convertedProfitCad * (1 - FX_FEE_RATE);

  return {
    purchaseCostUsd,
    saleValueUsd,
    grossProfitUsd,
    finalProfitCad,
  };
}
