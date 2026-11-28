import React, { useState } from "react";
import { FX_FEE_RATE, USD_TO_CAD_RATE } from "./config/settings.js";
import { calculateProfit } from "./utils/profitCalculator.js";

const fields = [
  { name: "shares", label: "Number of shares", hint: "How many shares do you own?", step: "any" },
  { name: "purchasePrice", label: "Purchase price per share", hint: "USD per share", step: "0.01" },
  { name: "sellingPrice", label: "Future selling price per share", hint: "USD per share", step: "0.01" },
];

const currency = (value, code) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
  }).format(value);

function App() {
  const [values, setValues] = useState({ shares: "", purchasePrice: "", sellingPrice: "" });
  const entries = Object.values(values);
  const hasEmpty = entries.some((value) => value.trim() === "");
  const hasInvalid = entries.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0);
  const results = !hasEmpty && !hasInvalid
    ? calculateProfit(Number(values.shares), Number(values.purchasePrice), Number(values.sellingPrice))
    : null;
  const isProfit = results && results.finalProfitCad >= 0;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div className="eyebrow"><span className="eyebrow-dot" /> PERSONAL FINANCE</div>
        <h1>Stock Profit Converter</h1>
        <p className="intro">See what your investment could earn in Canadian dollars.</p>
      </header>

      <div className="layout">
        <section className="card input-card" aria-labelledby="details-heading">
          <div className="section-heading">
            <span className="step-number">01</span>
            <div>
              <h2 id="details-heading">Your trade</h2>
              <p>Enter your share details to get an estimate.</p>
            </div>
          </div>
          <div className="fields">
            {fields.map((field) => (
              <label className="field" key={field.name}>
                <span className="field-label">{field.label}</span>
                <span className="input-wrap">
                  <input
                    type="number"
                    name={field.name}
                    min="0"
                    step={field.step}
                    inputMode="decimal"
                    placeholder="0"
                    value={values[field.name]}
                    onChange={updateField}
                    aria-describedby={`${field.name}-hint`}
                  />
                  {field.name !== "shares" && <span className="input-unit">USD</span>}
                </span>
                <span className="field-hint" id={`${field.name}-hint`}>{field.hint}</span>
              </label>
            ))}
          </div>
          <div className="privacy-note"><span aria-hidden="true">↗</span> Your numbers stay in this browser.</div>
        </section>

        <section className={`card result-card ${results ? (isProfit ? "is-profit" : "is-loss") : ""}`} aria-labelledby="result-heading" aria-live="polite">
          <div className="section-heading result-heading">
            <span className="step-number">02</span>
            <div>
              <h2 id="result-heading">Your estimate</h2>
              <p>Based on your trade details.</p>
            </div>
          </div>

          {results ? (
            <>
              <div className="hero-result">
                <span className="result-caption">ESTIMATED {isProfit ? "PROFIT" : "LOSS"} IN CAD</span>
                <strong className="result-total">{currency(results.finalProfitCad, "CAD")}</strong>
                <span className="result-status"><span className="status-dot" /> {isProfit ? "After conversion fee" : "After conversion fee"}</span>
              </div>
              <div className="breakdown">
                <div className="breakdown-row"><span>Total purchase cost</span><strong>{currency(results.purchaseCostUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Total sale value</span><strong>{currency(results.saleValueUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Gross {results.grossProfitUsd < 0 ? "loss" : "profit"}</span><strong className={results.grossProfitUsd < 0 ? "negative" : "positive"}>{currency(results.grossProfitUsd, "USD")} <small>USD</small></strong></div>
              </div>
              <div className="assumptions">
                <div className="assumption-row"><span>Exchange rate</span><strong>1 USD = {currency(USD_TO_CAD_RATE, "CAD")}</strong></div>
                <div className="assumption-row"><span>Wealthsimple-style FX fee</span><strong>{(FX_FEE_RATE * 100).toFixed(1)}%</strong></div>
              </div>
              <p className="formula-note">FX fee is applied to the converted profit amount.</p>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">↗</div>
              <h3>{hasInvalid ? "Check your numbers" : "Your result will appear here"}</h3>
              <p>{hasInvalid ? "Use valid numbers that are zero or greater." : "Fill in all three fields to see your estimated profit or loss."}</p>
            </div>
          )}
        </section>
      </div>

      <footer className="page-footer">An estimate for planning purposes. Actual exchange rates and fees may vary.</footer>
    </main>
  );
}

export default App;
