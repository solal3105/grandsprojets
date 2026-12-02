// L'en-tête, le pied, le titre et la description sont ceux du panneau latéral :
// shadcn-vue leur donne la même forme, ils reposent sur le même dialogue de reka-ui.
export { default as DialogContent } from './DialogContent.vue'
export {
  SheetHeader as DialogHeader, SheetFooter as DialogFooter,
  SheetTitle as DialogTitle, SheetDescription as DialogDescription,
} from '../sheet'
export { DialogRoot as Dialog, DialogTrigger, DialogClose } from 'reka-ui'
