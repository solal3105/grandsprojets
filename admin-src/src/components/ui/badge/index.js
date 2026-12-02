import { cva } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors [&_svg]:size-3 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground shadow',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive: 'border-transparent bg-destructive text-destructive-foreground shadow',
        outline: 'text-foreground',
        // Hors shadcn : les deux états d'un projet ou d'une invitation
        warning: 'border-transparent bg-warning/10 text-warning',
        success: 'border-transparent bg-success/10 text-success',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)
