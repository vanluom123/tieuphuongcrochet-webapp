import { format, formatDistance, type Locale } from 'date-fns'
import { enUS, vi } from 'date-fns/locale'

const localeMap: Record<string, Locale> = {
  en: enUS,
  'en-US': enUS,
  vi: vi,
  'vi-VN': vi,
}

export const getCurrentDate = (d: Date | number | string, formatDate = 'dd/MM/yyyy'): string =>
  format(new Date(d), formatDate === 'DD/MM/YYYY' ? 'dd/MM/yyyy' : formatDate)

export const getDateFormatted = (
  dateString: string | number | Date,
  locale: 'en' | 'vi' = 'en',
): string => {
  const date = new Date(dateString)
  const year = new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date)
  const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date)
  const day = new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(date)
  const hour = new Intl.DateTimeFormat(locale, { hour: '2-digit' }).format(date)
  const minute = new Intl.DateTimeFormat(locale, { minute: '2-digit' }).format(date)

  return `${day} ${month}, ${year} - ${hour}:${minute}`
}

export const timeUtils = {
  timeAgo: (dateInput: string | number[] | Date, localeStr = 'vi'): string => {
    if (!dateInput) return ''

    try {
      const locale = localeMap[localeStr] || vi

      if (Array.isArray(dateInput)) {
        if (dateInput.length < 3) return ''
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateInput
        const date = new Date(year, month - 1, day, hour, minute, second)
        return formatDistance(date, new Date(), { addSuffix: true, locale })
      }

      if (typeof dateInput === 'string') {
        if (/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}/.test(dateInput)) {
          const date = new Date(
            dateInput.replace(
              /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/,
              '$3-$2-$1T$4:$5:$6Z',
            ),
          )
          return formatDistance(date, new Date(), { addSuffix: true, locale })
        }

        if (/\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(dateInput)) {
          const date = new Date(
            dateInput.replace(
              /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/,
              '$1-$2-$3T$4:$5:$6Z',
            ),
          )
          return formatDistance(date, new Date(), { addSuffix: true, locale })
        }
      }

      const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
      if (!Number.isNaN(date.getTime())) {
        return formatDistance(date, new Date(), { addSuffix: true, locale })
      }

      return dateInput.toString()
    } catch {
      return String(dateInput)
    }
  },
}
