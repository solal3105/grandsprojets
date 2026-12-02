import { cva } from 'class-variance-authority'

/* Le bouton d'une ligne du menu latéral (shadcn-vue « SidebarMenuButton »). */
export const boutonMenu = cva(
  'flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-none ring-sidebar-ring transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: {
      taille: { default: 'h-8', lg: 'h-12' },
    },
    defaultVariants: { taille: 'default' },
  },
)
