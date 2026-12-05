import React, { useState } from "react";
import { Button, Card, Glass } from "react-magic-ui";
import { FX_FEE_RATE, USD_TO_CAD_RATE } from "./config/settings.js";
import { calculate100SharePurchase, calculateCoveredCall, calculateProfit } from "./utils/profitCalculator.js";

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
  const [values, setValues] = useState({ shares: "100", purchasePrice: "", sellingPrice: "" });
  const [profitCurrency, setProfitCurrency] = useState("CAD");
  const [isDark, setIsDark] = useState(() => localStorage.getItem("stock-lens-theme") === "dark");
  const [activePage, setActivePage] = useState("profit");
  const [sharePriceUsd, setSharePriceUsd] = useState("");
  const [sharePriceCurrency, setSharePriceCurrency] = useState("CAD");
  const [coveredCallValues, setCoveredCallValues] = useState({ purchasePrice: "", strikePrice: "", premium: "" });
  const [coveredCallCurrency, setCoveredCallCurrency] = useState("CAD");
  const [includeCoveredCallPremium, setIncludeCoveredCallPremium] = useState(true);
  const entries = Object.values(values);
  const hasEmpty = entries.some((value) => value.trim() === "");
  const hasInvalid = entries.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0);
  const results = !hasEmpty && !hasInvalid
    ? calculateProfit(Number(values.shares), Number(values.purchasePrice), Number(values.sellingPrice))
    : null;
  const isProfit = results && (profitCurrency === "CAD" ? results.finalProfitCad : results.grossProfitUsd) >= 0;
  const sharePriceEmpty = sharePriceUsd.trim() === "";
  const sharePriceInvalid = !Number.isFinite(Number(sharePriceUsd)) || Number(sharePriceUsd) < 0;
  const shareResults = !sharePriceEmpty && !sharePriceInvalid
    ? calculate100SharePurchase(Number(sharePriceUsd))
    : null;
  const coveredCallEntries = Object.values(coveredCallValues);
  const coveredCallEmpty = coveredCallEntries.some((value) => value.trim() === "");
  const coveredCallInvalid = coveredCallEntries.some((value) => !Number.isFinite(Number(value)) || Number(value) < 0);
  const coveredCallResults = !coveredCallEmpty && !coveredCallInvalid
    ? calculateCoveredCall(Number(coveredCallValues.purchasePrice), Number(coveredCallValues.strikePrice), Number(coveredCallValues.premium))
    : null;

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function clearInputs() {
    setValues({ shares: "100", purchasePrice: "", sellingPrice: "" });
  }

  function clearSharePrice() {
    setSharePriceUsd("");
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
          <Button className="theme-toggle" size="small" rounded type="button" onClick={toggleTheme} aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"} title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
            {isDark ? (
              <svg className="theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true">
                <defs>
                  <mask id="theme-moon-cutout">
                    <rect width="24" height="24" fill="white" />
                    <circle cx="17" cy="7" r="8.5" fill="black" />
                  </mask>
                </defs>
                <circle cx="11" cy="13" r="9" mask="url(#theme-moon-cutout)" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
            )}
          </Button>
        </div>
        <h1>Stock Profit Converter</h1>
        <p className="intro">{activePage === "profit" ? "See what your investment could earn in Canadian dollars." : activePage === "shares" ? "Estimate the cost of 100 shares in CAD or USD." : "Estimate your covered call premium and profit if your shares are called away."}</p>
      </header>

      {activePage === "profit" ? <div className="layout">
        <Card className="card input-card" role="region" aria-labelledby="details-heading" material="frosted" size="large">
          <div className="section-heading">
            <span className="step-number">01</span>
            <div>
              <h2 id="details-heading">Your trade</h2>
              <p>Enter your share details to get an estimate.</p>
            </div>
          </div>
          <div className="profit-currency-row">
            <span className="field-label">Display currency</span>
            <div className="currency-toggle" role="group" aria-label="Profit display currency">
              {["USD", "CAD"].map((code) => (
                <button key={code} type="button" className={profitCurrency === code ? "selected" : ""} aria-pressed={profitCurrency === code} onClick={() => setProfitCurrency(code)}>{code}</button>
              ))}
            </div>
          </div>
          <div className="fields-heading">
            <span className="field-label">Trade details</span>
            <Button className="clear-button" size="small" type="button" onClick={clearInputs} disabled={hasEmpty && entries.every((value) => value === "")}>
              Clear
            </Button>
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
        </Card>

        <Card className={`card result-card ${results ? (isProfit ? "is-profit" : "is-loss") : ""}`} role="region" aria-labelledby="result-heading" aria-live="polite" material="frosted" size="large">
          <div className="section-heading result-heading">
            <span className="step-number">02</span>
            <div>
              <h2 id="result-heading">Your estimate</h2>
              <p>Based on your trade details.</p>
            </div>
          </div>

          {results ? (
            <>
              <Glass className="hero-result">
                <span className="result-caption">ESTIMATED {((profitCurrency === "CAD" ? results.finalProfitCad : results.grossProfitUsd) >= 0) ? "PROFIT" : "LOSS"} IN {profitCurrency}</span>
                <strong className="result-total">{currency(profitCurrency === "CAD" ? results.finalProfitCad : results.grossProfitUsd, profitCurrency)}</strong>
                <span className="result-status"><span className="status-dot" /> {profitCurrency === "CAD" ? "After buy + sell FX fees" : "USD result; no FX fees"}</span>
              </Glass>
              <div className="breakdown">
                <div className="breakdown-row"><span>Total purchase cost</span><strong>{currency(results.purchaseCostUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Total sale value</span><strong>{currency(results.saleValueUsd, "USD")} <small>USD</small></strong></div>
                <div className="breakdown-row"><span>Gross {results.grossProfitUsd < 0 ? "loss" : "profit"}</span><strong className={results.grossProfitUsd < 0 ? "negative" : "positive"}>{currency(results.grossProfitUsd, "USD")} <small>USD</small></strong></div>
              </div>
              {profitCurrency === "CAD" && <div className="conversion-breakdown">
                <div className="assumption-row"><span>Purchase cost in CAD, incl. buy FX fee</span><strong>{currency(results.purchaseCostCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Sale proceeds in CAD, after sell FX fee</span><strong>{currency(results.saleValueCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Net profit as % of purchase cost</span><strong className={results.profitPercentage >= 0 ? "positive" : "negative"}>{results.profitPercentage.toFixed(2)}%</strong></div>
                <div className="assumption-row"><span>Buy conversion fee</span><strong>{currency(results.purchaseFxFeeCad, "CAD")}</strong></div>
                <div className="assumption-row"><span>Sell conversion fee</span><strong>{currency(results.saleFxFeeCad, "CAD")}</strong></div>
              </div>}
              {profitCurrency === "CAD" && <div className="assumptions">
                <div className="assumption-row"><span>Reference exchange rate</span><strong>1 USD = {currency(USD_TO_CAD_RATE, "CAD")}</strong></div>
                <div className="assumption-row"><span>FX conversion fee per conversion</span><strong>{(FX_FEE_RATE * 100).toFixed(1)}%</strong></div>
              </div>}
              {profitCurrency === "CAD" && <p className="formula-note">The 1.5% is the conversion fee, charged on top of the corporate exchange rate, once when buying and again when selling. Assumes CAD-funded trades with USD proceeds converted back to CAD.</p>}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /></svg></div>
              <h3>{hasInvalid ? "Check your numbers" : "Your result will appear here"}</h3>
              <p>{hasInvalid ? "Use valid numbers that are zero or greater." : "Fill in all three fields to see your estimated profit or loss."}</p>
            </div>
          )}
        </Card>
      </div> : activePage === "shares" ? (
        <div className="share-calculator-layout">
          <Card className="card input-card" role="region" aria-labelledby="share-details-heading" material="frosted" size="large">
            <div className="section-heading">
              <span className="step-number">01</span>
              <div>
                <h2 id="share-details-heading">Buy 100 shares</h2>
                <p>Enter the USD price for one share.</p>
              </div>
            </div>
            <div className="share-price-field">
              <div className="fields-heading">
                <span className="field-label">Purchase details</span>
                <Button className="clear-button" size="small" type="button" onClick={clearSharePrice} disabled={sharePriceEmpty}>
                  Clear
                </Button>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="share-price-usd">Price per share</label>
                <span className="input-wrap">
                  <input
                    id="share-price-usd"
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={sharePriceUsd}
                    onChange={(event) => setSharePriceUsd(event.target.value)}
                    aria-describedby="share-price-hint"
                  />
                  <span className="stepper" aria-label="Price per share controls">
                    <button type="button" aria-label="Increase price per share" onClick={() => setSharePriceUsd(String(Number(((Number(sharePriceUsd) || 0) + 0.01).toFixed(2))))}>
                      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 7.5 3.5-3 3.5 3" /></svg>
                    </button>
                    <button type="button" aria-label="Decrease price per share" disabled={!sharePriceUsd || Number(sharePriceUsd) <= 0} onClick={() => setSharePriceUsd(String(Math.max(0, Number((Number(sharePriceUsd) - 0.01).toFixed(2)))))}>
                      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3 3.5-3" /></svg>
                    </button>
                  </span>
                  <span className="input-unit">USD</span>
                </span>
                <span className="field-hint" id="share-price-hint">Price of one share in US dollars</span>
              </div>
            </div>
            <div className="share-note">{sharePriceCurrency === "CAD" ? "CAD estimate includes the configured buy-side FX conversion fee." : "USD estimate uses the entered share price without currency conversion or FX fees."}</div>
          </Card>

          <Card className="card result-card share-result-card" role="region" aria-labelledby="share-result-heading" aria-live="polite" material="frosted" size="large">
            <div className="section-heading result-heading">
              <span className="step-number">02</span>
              <div>
                <h2 id="share-result-heading">{sharePriceCurrency} needed</h2>
                <p>For 100 shares at your entered price.</p>
              </div>
            </div>
            {shareResults ? (
              <>
                <div className="result-controls share-currency-controls">
                  <div className="currency-toggle" role="group" aria-label="Buying power display currency">
                    {["CAD", "USD"].map((currencyCode) => (
                      <button key={currencyCode} type="button" className={sharePriceCurrency === currencyCode ? "selected" : ""} aria-pressed={sharePriceCurrency === currencyCode} onClick={() => setSharePriceCurrency(currencyCode)}>{currencyCode}</button>
                    ))}
                  </div>
                </div>
                <Glass className="hero-result">
                  <span className="result-caption">ESTIMATED BUYING POWER REQUIRED</span>
                  <strong className="result-total share-total">{currency(sharePriceCurrency === "CAD" ? shareResults.totalCad : shareResults.totalUsd, sharePriceCurrency)}</strong>
                  <span className="result-status"><span className="status-dot" /> {sharePriceCurrency === "CAD" ? "Includes buy FX fee" : "No currency conversion or FX fee"}</span>
                </Glass>
                <div className="conversion-breakdown share-breakdown">
                  <div className="assumption-row"><span>Shares</span><strong>{shareResults.shares}</strong></div>
                  {sharePriceCurrency === "CAD" ? (
                    <>
                      <div className="assumption-row"><span>Total stock price</span><strong>{currency(shareResults.totalUsd, "USD")}</strong></div>
                      <div className="assumption-row"><span>Converted at 1 USD = {currency(USD_TO_CAD_RATE, "CAD")}</span><strong>{currency(shareResults.exchangeValueCad, "CAD")}</strong></div>
                      <div className="assumption-row"><span>Buy FX conversion fee ({(FX_FEE_RATE * 100).toFixed(1)}%)</span><strong>{currency(shareResults.fxFeeCad, "CAD")}</strong></div>
                    </>
                  ) : (
                    <div className="assumption-row"><span>Total cost in USD</span><strong>{currency(shareResults.totalUsd, "USD")}</strong></div>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-state share-empty-state">
                <div className="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16" /><path d="M8 15h2m2-4h2m2-4h2" /></svg></div>
                <h3>{sharePriceInvalid ? "Check the stock price" : "Your estimate will appear here"}</h3>
                <p>{sharePriceInvalid ? "Enter a valid price that is zero or greater." : "Enter a price per share to see the cost for 100 shares."}</p>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div className="share-calculator-layout">
          <Card className="card input-card" role="region" aria-labelledby="covered-call-details-heading" material="frosted" size="large">
            <div className="section-heading">
              <span className="step-number">01</span>
              <div>
                <h2 id="covered-call-details-heading">Covered call</h2>
                <p>One contract covering 100 shares.</p>
              </div>
            </div>
            <div className="fields-heading">
              <span className="field-label">Option details</span>
              <Button className="clear-button" size="small" type="button" onClick={() => setCoveredCallValues({ purchasePrice: "", strikePrice: "", premium: "" })} disabled={coveredCallEmpty}>Clear</Button>
            </div>
            <div className="fields">
              {[
                { name: "purchasePrice", label: "Share purchase price", hint: "USD per share" },
                { name: "strikePrice", label: "Call strike price", hint: "USD per share" },
                { name: "premium", label: "Option premium", hint: "USD per share; enter the quoted premium" },
              ].map((field) => (
                <div className="field" key={field.name}>
                  <label className="field-label" htmlFor={`covered-${field.name}`}>{field.label}</label>
                  <span className="input-wrap">
                    <input id={`covered-${field.name}`} type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" value={coveredCallValues[field.name]} onChange={(event) => setCoveredCallValues((current) => ({ ...current, [field.name]: event.target.value }))} />
                    <span className="input-unit">USD</span>
                  </span>
                  <span className="field-hint">{field.hint}</span>
                </div>
              ))}
            </div>
            <div className="share-note">Assumes 100 shares are assigned at the strike and USD amounts are converted to CAD using the configured rate and FX fees.</div>
          </Card>

          <Card className={`card result-card share-result-card ${coveredCallResults ? (((coveredCallCurrency === "CAD" ? coveredCallResults.stockGainCad : coveredCallResults.stockGainUsd) + (includeCoveredCallPremium ? (coveredCallCurrency === "CAD" ? coveredCallResults.premiumCad : coveredCallResults.premiumUsd) : 0)) >= 0 ? "is-profit" : "is-loss") : ""}`} role="region" aria-labelledby="covered-call-result-heading" aria-live="polite" material="frosted" size="large">
            <div className="section-heading result-heading">
              <span className="step-number">02</span>
              <div>
                <h2 id="covered-call-result-heading">If shares are called away</h2>
                <p>Estimated outcome when the stock reaches your strike.</p>
              </div>
            </div>
            {coveredCallResults ? (
              <>
                <div className="result-controls">
                  <div className="currency-toggle" role="group" aria-label="Profit display currency">
                    {["CAD", "USD"].map((currencyCode) => (
                      <button key={currencyCode} type="button" className={coveredCallCurrency === currencyCode ? "selected" : ""} aria-pressed={coveredCallCurrency === currencyCode} onClick={() => setCoveredCallCurrency(currencyCode)}>{currencyCode}</button>
                    ))}
                  </div>
                  <div className="premium-control">
                    <span>Premium</span>
                    <button className={`premium-switch ${includeCoveredCallPremium ? "on" : ""}`} type="button" role="switch" aria-checked={includeCoveredCallPremium} onClick={() => setIncludeCoveredCallPremium((included) => !included)}>
                      <span className="premium-switch-thumb" />
                      <span>{includeCoveredCallPremium ? "Included" : "Excluded"}</span>
                    </button>
                  </div>
                </div>
                <Glass className="hero-result">
                  <span className="result-caption">ESTIMATED {includeCoveredCallPremium ? "PROFIT" : "SHARE GAIN / LOSS"} IN {coveredCallCurrency}</span>
                  <strong className="result-total share-total">{currency((coveredCallCurrency === "CAD" ? coveredCallResults.stockGainCad : coveredCallResults.stockGainUsd) + (includeCoveredCallPremium ? (coveredCallCurrency === "CAD" ? coveredCallResults.premiumCad : coveredCallResults.premiumUsd) : 0), coveredCallCurrency)}</strong>
                  <span className="result-status"><span className="status-dot" /> {coveredCallCurrency === "CAD" ? `Includes estimated FX fees${includeCoveredCallPremium ? " and premium" : ""}` : `USD result; no conversion fees${includeCoveredCallPremium ? ", premium included" : ""}`}</span>
                </Glass>
                <div className="conversion-breakdown share-breakdown">
                  <div className="assumption-row"><span>Premium rate on purchase price</span><strong>{coveredCallResults.premiumRate.toFixed(2)}%</strong></div>
                  <div className="assumption-row"><span>{`Premium ${includeCoveredCallPremium ? "included" : "excluded"} from profit`}</span><strong>{currency(coveredCallCurrency === "CAD" ? coveredCallResults.premiumCad : coveredCallResults.premiumUsd, coveredCallCurrency)}</strong></div>
                  <div className="assumption-row"><span>{coveredCallCurrency === "CAD" ? "Share gain or loss at strike, after FX fees" : "Share gain or loss at strike"}</span><strong className={(coveredCallCurrency === "CAD" ? coveredCallResults.stockGainCad : coveredCallResults.stockGainUsd) >= 0 ? "positive" : "negative"}>{currency(coveredCallCurrency === "CAD" ? coveredCallResults.stockGainCad : coveredCallResults.stockGainUsd, coveredCallCurrency)}</strong></div>
                  <div className="assumption-row"><span>Shares assigned</span><strong>{coveredCallResults.shares}</strong></div>
                  {coveredCallCurrency === "CAD" && <div className="assumption-row"><span>FX rate / fee per conversion</span><strong>1 USD = {currency(USD_TO_CAD_RATE, "CAD")} · {(FX_FEE_RATE * 100).toFixed(1)}%</strong></div>}
                </div>
              </>
            ) : (
              <div className="empty-state share-empty-state">
                <div className="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /></svg></div>
                <h3>{coveredCallInvalid ? "Check your numbers" : "Your estimate will appear here"}</h3>
                <p>{coveredCallInvalid ? "Enter valid prices and premium that are zero or greater." : "Enter your purchase price, strike, and premium to estimate the CAD profit at assignment."}</p>
              </div>
            )}
          </Card>
        </div>
      )}

      <footer className="page-footer">
        <p>Estimate only. Wealthsimple’s corporate exchange rate includes a variable spread; actual rates and fees can vary.</p>
        <p>Fee details: <a href="https://help.wealthsimple.com/hc/en-ca/articles/4415548242971-Convert-funds-between-CAD-and-USD" target="_blank" rel="noreferrer">FX conversion fees</a> · <a href="https://help.wealthsimple.com/hc/en-ca/articles/4414660979355-Upgrade-to-USD-accounts-for-trading" target="_blank" rel="noreferrer">USD accounts</a></p>
      </footer>

      <Glass as="nav" className="bottom-nav" aria-label="App pages">
        <Button className={activePage === "profit" ? "nav-item active" : "nav-item"} size="small" type="button" aria-current={activePage === "profit" ? "page" : undefined} onClick={() => setActivePage("profit")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /></svg>
          <span>Profit</span>
        </Button>
        <Button className={activePage === "shares" ? "nav-item active" : "nav-item"} size="small" type="button" aria-current={activePage === "shares" ? "page" : undefined} onClick={() => setActivePage("shares")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="7.5" ry="3" /><path d="M4.5 6v5c0 1.7 3.4 3 7.5 3 1.4 0 2.7-.2 3.8-.5M4.5 11v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-5M4.5 6v5c0 1.7 3.4 3 7.5 3" /><path d="M19.5 8v3" /></svg>
          <span>100 shares</span>
        </Button>
        <Button className={activePage === "covered" ? "nav-item active" : "nav-item"} size="small" type="button" aria-current={activePage === "covered" ? "page" : undefined} onClick={() => setActivePage("covered")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 16.5 9 11l3.5 3.5L20.5 6.5" /><path d="M15.5 6.5h5v5" /><path d="M4 20h16" /></svg>
          <span>Covered call</span>
        </Button>
      </Glass>
    </main>
  );
}

export default App;
