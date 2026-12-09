import { useMemo } from 'react'

import { CURRENCY } from '@/app/lib/constants'

interface CurrencyTextProps {
  price?: number
  currency_code?: string
}

const FormattedCurrency = ({ price, currency_code }: CurrencyTextProps) => {
  const formattedPrice = useMemo(() => {
    if (!price) {
      return ''
    }

    if (!currency_code || currency_code === CURRENCY.VND) {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        minimumFractionDigits: 0,
      }).format(price)
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency_code,
      minimumFractionDigits: 0,
    }).format(price)
  }, [price, currency_code])

  return <div className="price-wrap">{formattedPrice}</div>
}

export default FormattedCurrency
