import { formatPrice } from '../../config/currency'
import { getServicePriceUgx } from '../../config/prices'

/** Displays UGX with live USD equivalent. Pass `priceUgx` or a service object. */
export default function ServicePrice({ priceUgx, service, className = '' }) {
  const amount = priceUgx ?? (service ? getServicePriceUgx(service) : null)
  return <span className={className}>{formatPrice(amount)}</span>
}
