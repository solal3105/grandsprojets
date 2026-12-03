import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Fusion de classes Tailwind, la même que celle des composants Inspira UI et
// shadcn-vue : la dernière classe d'une même propriété l'emporte.
export function cn(...entrees) {
  return twMerge(clsx(entrees))
}
