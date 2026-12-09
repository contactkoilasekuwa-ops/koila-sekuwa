/* Duotone, illustration-style nav icons (outline + soft tint + solid accents).
   Colour comes from `currentColor`, so set it with a text-* class. */
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { className?: string }

const base = {
  viewBox: '0 0 32 32',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function HomeIcon(p: P) {
  return (
    <svg {...base} {...p}>
      <path d="M7 14.5V26a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V14.5" fill="currentColor" fillOpacity=".14" />
      <path d="M3.5 15.5 16 5l12.5 10.5" strokeWidth="2.4" />
      <path d="M22 7.5V5h3v5" />
      <path d="M13 27v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7" fill="currentColor" stroke="none" />
      <rect x="9.5" y="16" width="3" height="3" rx=".5" />
      <rect x="19.5" y="16" width="3" height="3" rx=".5" />
    </svg>
  )
}

export function LocationIcon(p: P) {
  return (
    <svg {...base} {...p}>
      <ellipse cx="16" cy="27" rx="8" ry="2.2" fill="currentColor" fillOpacity=".14" />
      <path d="M16 25s-8.5-7.6-8.5-13.6a8.5 8.5 0 0 1 17 0C24.5 17.4 16 25 16 25Z" fill="currentColor" fillOpacity=".14" />
      <circle cx="16" cy="11.6" r="3.6" fill="currentColor" stroke="none" />
      <circle cx="16" cy="11.6" r="1.3" fill="#fff" stroke="none" />
    </svg>
  )
}

export function AboutIcon(p: P) {
  // chef hat — "who we are"
  return (
    <svg {...base} {...p}>
      <path d="M9.5 18.5a5 5 0 0 1-1.2-9.8 6 6 0 0 1 11.2-2.2 5 5 0 0 1 4.6 8.6 5 5 0 0 1-1.6 3.4" fill="currentColor" fillOpacity=".14" />
      <path d="M10 18v6.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V18" fill="currentColor" fillOpacity=".14" />
      <path d="M10 22h12" strokeWidth="2.6" />
      <path d="M13.5 13.5v4M16 12.5v5M18.5 13.5v4" />
    </svg>
  )
}

export function BlogIcon(p: P) {
  // document with pen
  return (
    <svg {...base} {...p}>
      <path d="M21 13V6a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v20a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-2" fill="currentColor" fillOpacity=".14" />
      <path d="M9.5 9.5h8M9.5 13h8M9.5 16.5h5M9.5 20h4" />
      <path d="m18 22 1-4L26.5 10.5a1.8 1.8 0 0 1 2.5 2.5L21.5 20.5Z" fill="currentColor" stroke="none" />
      <path d="m18 22 1-4 3 3Z" fill="#fff" stroke="none" />
    </svg>
  )
}

export function ContactIcon(p: P) {
  // envelope with a call badge
  return (
    <svg {...base} {...p}>
      <rect x="3.5" y="8" width="20" height="15" rx="2" fill="currentColor" fillOpacity=".14" />
      <path d="m4 9.5 9.5 7 9.5-7" />
      <circle cx="24" cy="22" r="5.5" fill="currentColor" stroke="none" />
      <path
        d="M22.2 19.8c.2-.2.6-.2.8 0l.8 1c.2.2.1.6-.1.8l-.4.3c.3.7.9 1.3 1.6 1.6l.3-.4c.2-.2.6-.3.8-.1l1 .8c.2.2.2.6 0 .8l-.5.5c-.4.4-1 .5-1.5.3a5 5 0 0 1-3.2-3.2c-.2-.5-.1-1.1.3-1.5Z"
        fill="#fff"
        stroke="none"
      />
    </svg>
  )
}

export function MenuBookIcon(p: P) {
  // covered dish (cloche) — the Menu button
  return (
    <svg {...base} {...p}>
      <path d="M5.5 22a10.5 10.5 0 0 1 21 0Z" fill="currentColor" fillOpacity=".18" />
      <path d="M3 22h26" strokeWidth="2.4" />
      <path d="M5 25.5h22" />
      <circle cx="16" cy="9.5" r="1.8" fill="currentColor" stroke="none" />
      <path d="M10 17.5a6.5 6.5 0 0 1 4-4" />
    </svg>
  )
}

export function SearchFoodIcon(p: P) {
  return (
    <svg {...base} {...p}>
      <circle cx="14" cy="14" r="8.5" fill="currentColor" fillOpacity=".14" />
      <path d="m20.5 20.5 6.5 6.5" strokeWidth="3" />
      <path d="M10.5 12a4 4 0 0 1 3.5-2.5" />
    </svg>
  )
}
