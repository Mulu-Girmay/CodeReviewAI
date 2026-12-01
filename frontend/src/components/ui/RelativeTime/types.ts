import type { HTMLAttributes } from 'react'

export interface RelativeTimeProps extends HTMLAttributes<HTMLTimeElement> {
  date: string | Date
}
