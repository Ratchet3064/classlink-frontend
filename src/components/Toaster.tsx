import { Toast } from '@base-ui/react/toast'
import { CircleCheck, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { toastManager } from '@/lib/toast'

/** Wraps the app so `toast.success()` from `lib/toast.ts` can show a message in the bottom-right corner. */
export function Toaster({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider toastManager={toastManager} timeout={4000}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 print:hidden">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function ToastList() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((t) => (
    <Toast.Root
      key={t.id}
      toast={t}
      className="flex items-start gap-3 rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg transition-all duration-200 data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 motion-reduce:transition-none dark:shadow-none"
    >
      {t.type === 'success' && <CircleCheck className="mt-0.5 size-4 shrink-0 text-status-good" aria-hidden />}
      <div className="min-w-0 flex-1">
        <Toast.Title className="text-sm font-medium">{t.title}</Toast.Title>
        {t.description && <Toast.Description className="text-sm text-muted-foreground">{t.description}</Toast.Description>}
      </div>
      <Toast.Close aria-label="Close" className="rounded-md text-muted-foreground hover:text-foreground">
        <X className="size-4" />
      </Toast.Close>
    </Toast.Root>
  ))
}
