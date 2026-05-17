import { describe, it, expect } from 'vitest'
import { CATALOG_SERVICES, REPAIR_SERVICES, getServicePriceUgx } from './prices'

describe('prices config', () => {
  it('catalog services use positive UGX amounts', () => {
    for (const service of CATALOG_SERVICES) {
      expect(service.priceUgx).toBeGreaterThan(0)
    }
  })

  it('repair pages have services with UGX prices', () => {
    for (const list of Object.values(REPAIR_SERVICES)) {
      expect(list.length).toBeGreaterThan(0)
      for (const item of list) {
        expect(item.priceUgx).toBeGreaterThan(0)
      }
    }
  })

  it('getServicePriceUgx prefers priceUgx field', () => {
    expect(getServicePriceUgx({ priceUgx: 100_000 })).toBe(100_000)
    expect(getServicePriceUgx({ price: 50_000 })).toBe(50_000)
  })
})
