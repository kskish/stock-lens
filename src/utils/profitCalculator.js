import { FX_FEE_RATE, USD_TO_CAD_RATE } from "../config/settings.js";

export function calculateProfit(shares, purchasePrice, sellingPrice) {
  const purchaseCostUsd = shares * purchasePrice;
  const saleValueUsd = shares * sellingPrice;
  const grossProfitUsd = saleValueUsd - purchaseCostUsd;
  const purchaseCostCadBeforeFee = purchaseCostUsd * USD_TO_CAD_RATE;
  const purchaseFxFeeCad = purchaseCostCadBeforeFee * FX_FEE_RATE;
  const purchaseCostCad = purchaseCostCadBeforeFee + purchaseFxFeeCad;
  const saleValueCadBeforeFee = saleValueUsd * USD_TO_CAD_RATE;
  const saleFxFeeCad = saleValueCadBeforeFee * FX_FEE_RATE;
  const saleValueCad = saleValueCadBeforeFee - saleFxFeeCad;
  const finalProfitCad = saleValueCad - purchaseCostCad;

  return {
    purchaseCostUsd,
    saleValueUsd,
    grossProfitUsd,
    purchaseCostCad,
    purchaseFxFeeCad,
    saleValueCad,
    saleFxFeeCad,
    finalProfitCad,
  };
}

export function calculate100SharePurchase(pricePerShareUsd) {
  const shares = 100;
  const totalUsd = pricePerShareUsd * shares;
  const exchangeValueCad = totalUsd * USD_TO_CAD_RATE;
  const fxFeeCad = exchangeValueCad * FX_FEE_RATE;

  return {
    shares,
    totalUsd,
    exchangeValueCad,
    fxFeeCad,
    totalCad: exchangeValueCad + fxFeeCad,
  };
}
