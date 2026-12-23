import { Toast } from '@base-ui/react/toast'

/** One toast list for the whole app; `<Toaster />` (in App.tsx) shows it. */
export const toastManager = Toast.createToastManager()

/** Short "done" messages, e.g. toast.success('Marks saved'). Errors stay next to their form instead. */
export const toast = {
  success: (title: string, description?: string) => toastManager.add({ title, description, type: 'success' }),
}
