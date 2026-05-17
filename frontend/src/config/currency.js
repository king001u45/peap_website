/**
 * PEAP Technologies — Currency Configuration
 *
 * Primary currency:   UGX (Uganda Shillings) — stored in DB
 * Secondary currency: USD (US Dollars)        — display only
 *
 * Service amounts: edit frontend/src/config/prices.js (UGX only).
 * To change currency codes or formatters, update this file.
 * The exchange rate is fetched live from the backend on app load.
 */

import { getApiBaseUrl, isNgrokHost } from './api'

// ── Internal state (populated on app load via loadCurrencyConfig) ────────────
let _rate = 3700      // fallback UGX per 1 USD
let _loaded = false

// ── Config ────────────────────────────────────────────────────────────────────
export const PRIMARY = {
  code: 'UGX',
  name: 'Uganda Shilling',
  symbol: 'UGX',
  decimals: 0,
}

export const SECONDARY = {
  code: 'USD',
  name: 'US Dollar',
  symbol: '$',
  decimals: 2,
}

// ── Rate management ───────────────────────────────────────────────────────────
export const setRate = (rate) => {
  _rate = parseFloat(rate)
  _loaded = true
}

export const getRate = () => _rate

export const isRateLoaded = () => _loaded

// ── Formatters ────────────────────────────────────────────────────────────────

/**
 * Format a UGX amount.
 * e.g. formatUGX(370000) → "UGX 370,000"
 */
export const formatUGX = (amount) => {
  if (amount === null || amount === undefined || amount === '') return '—'
  return `UGX ${Math.round(parseFloat(amount)).toLocaleString()}`
}

/**
 * Convert UGX to USD and format.
 * e.g. formatUSD(370000) → "~$100.00"
 */
export const formatUSD = (amountUGX) => {
  if (!amountUGX || !_rate) return ''
  const usd = parseFloat(amountUGX) / _rate
  return `~$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/**
 * Full dual-currency display.
 * e.g. formatPrice(370000) → "UGX 370,000 (~$100.00)"
 *
 * This is the main function to use everywhere in the UI.
 */
export const formatPrice = (amountUGX) => {
  if (amountUGX === null || amountUGX === undefined || amountUGX === '') return '—'
  const ugx = formatUGX(amountUGX)
  const usd = formatUSD(amountUGX)
  return usd ? `${ugx} (${usd})` : ugx
}

/**
 * Format a price range.
 * e.g. formatPriceRange(100000, 200000) → "UGX 100,000 – UGX 200,000"
 */
export const formatPriceRange = (minUGX, maxUGX) => {
  return `${formatUGX(minUGX)} – ${formatUGX(maxUGX)}`
}

// ── App init ──────────────────────────────────────────────────────────────────
/**
 * Call this once on app load (in main.jsx or App.jsx).
 * Fetches the live rate from the backend and sets it globally.
 */
export const loadCurrencyConfig = async () => {
  try {
    const headers = isNgrokHost() ? { 'ngrok-skip-browser-warning': '1' } : {}
    const res = await fetch(`${getApiBaseUrl()}/currency/`, { headers })
    const data = await res.json()
    if (data.rate_ugx_per_usd) {
      setRate(data.rate_ugx_per_usd)
    }
  } catch (err) {
    console.warn('[PEAP] Could not fetch live exchange rate. Using fallback:', _rate)
  }
}
