import { describe, it, expect, beforeEach } from 'vitest'
import {
  formatUGX,
  formatUSD,
  formatPrice,
  formatPriceRange,
  setRate,
  getRate,
  PRIMARY,
  SECONDARY,
} from './currency'

describe('currency formatters', () => {
  beforeEach(() => {
    setRate(3700)
  })

  it('exposes primary and secondary config', () => {
    expect(PRIMARY.code).toBe('UGX')
    expect(SECONDARY.code).toBe('USD')
  })

  it('formats UGX amounts', () => {
    expect(formatUGX(370000)).toBe('UGX 370,000')
    expect(formatUGX(null)).toBe('—')
  })

  it('formats USD from UGX using live rate', () => {
    expect(formatUSD(370000)).toBe('~$100.00')
    expect(formatUSD(0)).toBe('')
  })

  it('formats dual currency price', () => {
    expect(formatPrice(370000)).toBe('UGX 370,000 (~$100.00)')
  })

  it('formats price ranges', () => {
    expect(formatPriceRange(100000, 200000)).toBe('UGX 100,000 – UGX 200,000')
  })

  it('stores exchange rate via setRate', () => {
    setRate(4000)
    expect(getRate()).toBe(4000)
  })
})
