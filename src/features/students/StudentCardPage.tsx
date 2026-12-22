import { QRCodeSVG } from 'qrcode.react'
import { Printer } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { Logo } from '@/components/Logo'
import { PageLoader } from '@/components/PageLoader'
import { Button, buttonVariants } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/api'
import { cn } from '@/lib/utils'
import { useStudent } from './api'

/**
 * A printable student card. The QR code holds only the student code (e.g. RC-00042), which the
 * attendance door screen will read with a USB scanner. Print CSS hides everything but the card.
 */
export function StudentCardPage() {
  const id = Number(useParams().id)
  const me = useCurrentUser()
  const student = useStudent(id)

  if (student.isPending) return <PageLoader />
  if (student.isError) return <FormError error={student.error} />
  const s = student.data

  return (
    <div className="space-y-6">
      <div className="flex gap-2 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer />
          Print
        </Button>
        <Link to={`/students/${s.id}`} className={cn(buttonVariants({ variant: 'outline' }))}>
          Back
        </Link>
      </div>
      {/* 85.6 x 54 mm is the size of a bank card */}
      <div className="flex h-[54mm] w-[85.6mm] items-center gap-4 rounded-xl border-2 bg-white p-4 text-black print:border">
        <QRCodeSVG value={s.studentCode} size={120} marginSize={1} aria-label={`QR code ${s.studentCode}`} />
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold uppercase">{me.institute.name}</p>
          <p className="leading-tight font-semibold">{s.fullName}</p>
          <p className="font-mono text-lg">{s.studentCode}</p>
          <p className="text-xs">
            Grade {s.grade}
            {s.examYear && ` · ${s.examYear} exam`}
          </p>
          <p className="flex items-center gap-1 pt-1 text-[10px] text-black/60">
            <Logo variant="mark" />
            ClassLink
          </p>
        </div>
      </div>
    </div>
  )
}
