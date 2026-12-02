import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Fusion de classes Tailwind, la même que celle du site vitrine.
export function cn(...entrees) {
  return twMerge(clsx(entrees))
}
