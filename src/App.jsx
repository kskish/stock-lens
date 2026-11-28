import React, { useState } from "react";
import { FX_FEE_RATE, USD_TO_CAD_RATE } from "./config/settings.js";
import { calculateProfit } from "./utils/profitCalculator.js";

const fields = [
  { name: "shares", label: "Number of shares", hint: "How many shares do you own?", step: "any", controlStep: 1 },
  { name: "purchasePrice", label: "Purchase price per share", hint: "USD per share", step: "0.01", controlStep: 0.01 },
  { name: "sellingPrice", label: "Future selling price per share", hint: "USD per share", step: "0.01", controlStep: 0.01 },
];

const currency = (value, code) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
  }).format(value);

function App() {
  const [values, setValues] = useState({ shares: "", purchasePrice: "", sellingPrice: "" });
  const [isDark, setIsDark] = useState(() => localStorage.getItem("stock-lens-theme") === "dark");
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

  function clearInputs() {
    setValues({ shares: "", purchasePrice: "", sellingPrice: "" });
  }

  function toggleTheme() {
    const nextTheme = isDark ? "light" : "dark";
    setIsDark(!isDark);
    localStorage.setItem("stock-lens-theme", nextTheme);
  }

  function adjustField(name, amount) {
    const currentValue = Number(values[name]) || 0;
    const nextValue = Math.max(0, currentValue + amount);
    setValues((current) => ({ ...current, [name]: String(Number(nextValue.toFixed(8))) }));
  }

  return (
    <main className="page-shell" data-theme={isDark ? "dark" : "light"}>
      <header className="page-header">
        <div className="header-topline">
          <div className="eyebrow"><span className="eyebrow-dot" /> PERSONAL FINANCE</div>
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"} title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
            {isDark ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 15.5A8.5 8.5 0 0 1 8.5 3.6 8.5 8.5 0 1 0 20.4 15.5Z" /></svg>
            )}
          </button>
        </div>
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
          <div className="fields-heading">
            <span className="field-label">Trade details</span>
            <button className="clear-button" type="button" onClick={clearInputs} disabled={hasEmpty && entries.every((value) => value === "")}>
              Clear
            </button>
          </div>
          <div className="fields">
            {fields.map((field) => (
              <div className="field" key={field.name}>
                <label className="field-label" htmlFor={field.name}>{field.label}</label>
                <span className="input-wrap">
                  <input
                    id={field.name}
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
                  <span className="stepper" aria-label={`${field.label} controls`}>
                    <button type="button" aria-label={`Increase ${field.label.toLowerCase()}`} onClick={() => adjustField(field.name, field.controlStep)}>
                      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 7.5 3.5-3 3.5 3" /></svg>
                    </button>
                    <button type="button" aria-label={`Decrease ${field.label.toLowerCase()}`} disabled={!values[field.name] || Number(values[field.name]) <= 0} onClick={() => adjustField(field.name, -field.controlStep)}>
                      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3 3.5-3" /></svg>
                    </button>
                  </span>
                  {field.name !== "shares" && <span className="input-unit">USD</span>}
                </span>
                <span className="field-hint" id={`${field.name}-hint`}>{field.hint}</span>
              </div>
            ))}
          </div>
          <div className="privacy-note"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg> Your numbers stay in this browser.</div>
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
                <span className="result-status"><span className="status-dot" /> After buy + sell FX fees</span>
              </div>
              <div className="breakdown">
                <div className="breakdown-row"><span>Total purchase cost</span><strong>{currency(results.purchaseCostUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Total sale value</span><strong>{currency(results.saleValueUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Gross {results.grossProfitUsd < 0 ? "loss" : "profit"}</span><strong className={results.grossProfitUsd < 0 ? "negative" : "positive"}>{currency(results.grossProfitUsd, "USD")} <small>USD</small></strong></div>
              </div>
              <div className="conversion-breakdown">
                <div className="assumption-row"><span>Purchase cost in CAD, incl. buy FX fee</span><strong>{currency(results.purchaseCostCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Sale proceeds in CAD, after sell FX fee</span><strong>{currency(results.saleValueCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Buy conversion fee</span><strong>{currency(results.purchaseFxFeeCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Sell conversion fee</span><strong>{currency(results.saleFxFeeCad, "CAD")}</strong></div>
              </div>
              <div className="assumptions">
                <div className="assumption-row"><span>Reference exchange rate</span><strong>1 USD = {currency(USD_TO_CAD_RATE, "CAD")}</strong></div>
                <div className="assumption-row"><span>FX conversion fee per conversion</span><strong>{(FX_FEE_RATE * 100).toFixed(1)}%</strong></div>
              </div>
              <p className="formula-note">The 1.5% is the conversion fee, charged on top of the corporate exchange rate, once when buying and again when selling. Assumes CAD-funded trades with USD proceeds converted back to CAD.</p>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /></svg></div>
              <h3>{hasInvalid ? "Check your numbers" : "Your result will appear here"}</h3>
              <p>{hasInvalid ? "Use valid numbers that are zero or greater." : "Fill in all three fields to see your estimated profit or loss."}</p>
            </div>
          )}
        </section>
      </div>

      <footer className="page-footer">
        <p>Estimate only. Wealthsimple’s corporate exchange rate includes a variable spread; actual rates and fees can vary.</p>
        <p>Fee details: <a href="https://help.wealthsimple.com/hc/en-ca/articles/4415548242971-Convert-funds-between-CAD-and-USD" target="_blank" rel="noreferrer">FX conversion fees</a> · <a href="https://help.wealthsimple.com/hc/en-ca/articles/4414660979355-Upgrade-to-USD-accounts-for-trading" target="_blank" rel="noreferrer">USD accounts</a></p>
      </footer>
    </main>
  );
}

export default App;
