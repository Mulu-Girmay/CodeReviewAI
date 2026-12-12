import { useEffect, useState } from 'react'
import type { RelativeTimeProps } from './types'

export function AppRelativeTime({ date, className = '', ...props }: RelativeTimeProps) {
  const [now, setNow] = useState(() => Date.now())
  const parsedDate = new Date(date)
  const timestamp = parsedDate.getTime()

  useEffect(() => {
    if (Number.isNaN(timestamp)) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setNow(Date.now())
    }, 60_000)

    return () => window.clearInterval(intervalId)
  }, [timestamp])

  if (Number.isNaN(timestamp)) {
    return null
  }

  const seconds = Math.floor((now - timestamp) / 1000)

  const formatter = new Intl.RelativeTimeFormat('en', {
    numeric: 'auto',
  })

  let value: number
  let unit: Intl.RelativeTimeFormatUnit

  if (Math.abs(seconds) < 60) {
    value = 0
    unit = 'second'
  } else if (Math.abs(seconds) < 3600) {
    value = Math.round(seconds / 60)
    unit = 'minute'
  } else if (Math.abs(seconds) < 86400) {
    value = Math.round(seconds / 3600)
    unit = 'hour'
  } else {
    value = Math.round(seconds / 86400)
    unit = 'day'
  }

  return (
    <time
      dateTime={parsedDate.toISOString()}
      className={`text-sm text-text-secondary ${className}`}
      {...props}
    >
      {formatter.format(-value, unit)}
    </time>
  )
}
