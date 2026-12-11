import { memo } from 'react'

import { CURRENCY } from '@/app/lib/constants'

const VND_FORMATTER = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  minimumFractionDigits: 0,
})

const currencyFormatters = new Map<string, Intl.NumberFormat>([[CURRENCY.VND, VND_FORMATTER]])

function getCurrencyFormatter(currencyCode?: string): Intl.NumberFormat {
  const normalizedCode =
    !currencyCode || currencyCode === CURRENCY.VND ? CURRENCY.VND : currencyCode
  const cached = currencyFormatters.get(normalizedCode)
  if (cached) {
    return cached
  }

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: normalizedCode,
    minimumFractionDigits: 0,
  })
  currencyFormatters.set(normalizedCode, formatter)
  return formatter
}

interface CurrencyTextProps {
  price?: number
  currency_code?: string
}

const FormattedCurrency = ({ price, currency_code }: CurrencyTextProps) => {
  const formattedPrice = price ? getCurrencyFormatter(currency_code).format(price) : ''

  return <div className="price-wrap">{formattedPrice}</div>
}

export default memo(FormattedCurrency)
