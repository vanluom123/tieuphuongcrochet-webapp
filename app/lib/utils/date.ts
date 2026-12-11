import { format, formatDistance, type Locale } from 'date-fns'
import { enUS, vi } from 'date-fns/locale'

const LOCALE_MAP = new Map<string, Locale>([
  ['en', enUS],
  ['en-US', enUS],
  ['vi', vi],
  ['vi-VN', vi],
])

const DMY_DATETIME_REGEX = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})/
const YMD_DATETIME_REGEX = /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/

interface DatePartFormatters {
  year: Intl.DateTimeFormat
  month: Intl.DateTimeFormat
  day: Intl.DateTimeFormat
  hour: Intl.DateTimeFormat
  minute: Intl.DateTimeFormat
}

const dateFormatterCache = new Map<'en' | 'vi', DatePartFormatters>()

const getDatePartFormatters = (locale: 'en' | 'vi'): DatePartFormatters => {
  const cached = dateFormatterCache.get(locale)
  if (cached) {
    return cached
  }

  const formatters: DatePartFormatters = {
    year: new Intl.DateTimeFormat(locale, { year: 'numeric' }),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }),
    day: new Intl.DateTimeFormat(locale, { day: '2-digit' }),
    hour: new Intl.DateTimeFormat(locale, { hour: '2-digit' }),
    minute: new Intl.DateTimeFormat(locale, { minute: '2-digit' }),
  }
  dateFormatterCache.set(locale, formatters)
  return formatters
}

export const getCurrentDate = (d: Date | number | string, formatDate = 'dd/MM/yyyy'): string =>
  format(new Date(d), formatDate === 'DD/MM/YYYY' ? 'dd/MM/yyyy' : formatDate)

export const getDateFormatted = (
  dateString: string | number | Date,
  locale: 'en' | 'vi' = 'en',
): string => {
  const date = new Date(dateString)
  const formatters = getDatePartFormatters(locale)
  const year = formatters.year.format(date)
  const month = formatters.month.format(date)
  const day = formatters.day.format(date)
  const hour = formatters.hour.format(date)
  const minute = formatters.minute.format(date)

  return `${day} ${month}, ${year} - ${hour}:${minute}`
}

export const timeUtils = {
  timeAgo: (dateInput: string | number[] | Date, localeStr = 'vi'): string => {
    if (!dateInput) return ''

    try {
      const locale = LOCALE_MAP.get(localeStr) ?? vi
      const now = new Date()

      if (Array.isArray(dateInput)) {
        if (dateInput.length < 3) return ''
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateInput
        const date = new Date(year, month - 1, day, hour, minute, second)
        return formatDistance(date, now, { addSuffix: true, locale })
      }

      if (typeof dateInput === 'string') {
        const dmyMatch = DMY_DATETIME_REGEX.exec(dateInput)
        if (dmyMatch) {
          const [, day, month, year, hour, minute, second] = dmyMatch
          const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
          return formatDistance(date, now, { addSuffix: true, locale })
        }

        const ymdMatch = YMD_DATETIME_REGEX.exec(dateInput)
        if (ymdMatch) {
          const [, year, month, day, hour, minute, second] = ymdMatch
          const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
          return formatDistance(date, now, { addSuffix: true, locale })
        }
      }

      const date = dateInput instanceof Date ? dateInput : new Date(dateInput)
      if (!Number.isNaN(date.getTime())) {
        return formatDistance(date, now, { addSuffix: true, locale })
      }

      return dateInput.toString()
    } catch {
      return String(dateInput)
    }
  },
}
