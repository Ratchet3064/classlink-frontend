import { useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSession } from '@/features/sessions/api'
import { ApiError } from '@/lib/api'
import { formatDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useScan } from './api'
import { scanMessage, type ScanMessage } from './scanMessage'

const TONES = {
  ok: 'border-green-600 bg-green-50 text-green-900',
  warning: 'border-amber-500 bg-amber-50 text-amber-900',
  error: 'border-red-600 bg-red-50 text-red-900',
}

/**
 * The door screen. A USB QR scanner acts like a keyboard: it types the student code and presses
 * Enter. The box is emptied straight away, so the next card can be scanned without waiting for
 * the server's answer.
 */
export function DoorPage() {
  const id = Number(useParams().id)
  const session = useSession(id)
  const scan = useScan(id)
  const input = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState('')
  const [history, setHistory] = useState<(ScanMessage & { key: number })[]>([]) // newest first
  const nextKey = useRef(0)

  if (session.isPending) return <PageLoader />
  if (session.isError) return <FormError error={session.error} />
  const s = session.data

  function show(message: ScanMessage) {
    const key = nextKey.current++
    setHistory((old) => [{ ...message, key }, ...old].slice(0, 10))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const scanned = code.trim()
    setCode('')
    input.current?.focus()
    if (!scanned) return
    try {
      // mutateAsync, because mutate's callbacks only run for the last of several quick scans
      show(scanMessage(await scan.mutateAsync(scanned)))
    } catch (error) {
      const detail = error instanceof ApiError ? error.message : 'No connection. Not marked, please scan again.'
      show({ tone: 'error', title: scanned, detail })
    }
  }

  const [latest, ...earlier] = history

  return (
    // A plain background (no dot grid) edge to edge, so the scan results stand out.
    <div className="-m-4 min-h-full bg-background p-4 md:-m-6 md:p-6">
      <div className="max-w-2xl space-y-6">
        <PageHeader
          title={s.courseName}
          description={`${formatDay(s.date)}, ${s.startTime}–${s.endTime}${s.hallName ? ` · ${s.hallName}` : ''}`}
          actions={
            <Link to={`/sessions/${id}`} className={cn(buttonVariants({ variant: 'outline' }))}>
              Attendance list
            </Link>
          }
        />
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            ref={input}
            autoFocus
            autoComplete="off"
            className="h-12 text-lg"
            placeholder="Scan a card or type a student code"
            aria-label="Student code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button type="submit" className="h-12">
            Mark
          </Button>
        </form>
        <div
          role="status"
          className={cn(
            'flex min-h-36 flex-col items-center justify-center rounded-xl border-4 p-4 text-center',
            latest ? TONES[latest.tone] : 'border-dashed text-muted-foreground',
          )}
        >
          {latest ? (
            <>
              <p className="text-3xl font-semibold">{latest.title}</p>
              <p className="text-xl">{latest.detail}</p>
            </>
          ) : (
            <p>Ready to scan</p>
          )}
        </div>
        <p className="text-center text-lg">
          <span className="font-semibold">{s.present}</span> of {s.expected} present
        </p>
        {earlier.length > 0 && (
          <ul className="divide-y text-sm">
            {earlier.map((m) => (
              <li key={m.key} className="flex justify-between gap-3 py-1.5">
                <span className="font-medium">{m.title}</span>
                <span className="text-muted-foreground">{m.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
