import { Printer } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { PageLoader } from '@/components/PageLoader'
import { Button, buttonVariants } from '@/components/ui/button'
import { formatDateTime, formatMoney, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import { PAYMENT_METHOD_LABELS } from '@/types/api'
import { useReceipt } from './api'

/**
 * A receipt for an 80 mm thermal printer. The paper size itself is chosen in the printer's settings;
 * here we make the slip 80 mm wide and remove the page margins. The <style> only exists while this
 * page is open, so it doesn't change how the student card prints.
 */
export function ReceiptPage() {
  const receipt = useReceipt(Number(useParams().id))

  if (receipt.isPending) return <PageLoader />
  if (receipt.isError) return <FormError error={receipt.error} />
  const r = receipt.data

  return (
    <div className="space-y-4">
      <style>{'@page { margin: 0 }'}</style>
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer />
          Print
        </Button>
        <Link to="/fees/collect" className={cn(buttonVariants({ variant: 'outline' }))}>
          Next payment
        </Link>
        <Link to={`/students/${r.studentId}`} className={cn(buttonVariants({ variant: 'outline' }))}>
          Student page
        </Link>
      </div>
      <div className="w-[80mm] space-y-3 border bg-white p-[4mm] text-sm text-black print:border-0">
        <div className="text-center">
          <p className="text-base font-semibold">{r.instituteName}</p>
          <p>Payment receipt</p>
        </div>
        <div>
          <Line label="Receipt" value={r.receiptNo} />
          <Line label="Date" value={formatDateTime(r.paidAt)} />
          <Line label="Student" value={r.studentName} />
          <Line label="Code" value={r.studentCode} />
        </div>
        <div className="space-y-1 border-y border-dashed border-black py-2">
          {r.lines.map((line, index) => (
            <Line
              key={index} // two classes can have the same name; the list never changes
              label={`${line.courseName}, ${formatMonth(line.month)}`}
              value={formatMoney(line.amount)}
              keepValueOnOneLine
            />
          ))}
        </div>
        <div className="text-base font-semibold">
          <Line label="Total" value={formatMoney(r.total)} />
        </div>
        <div>
          <Line label="Paid by" value={PAYMENT_METHOD_LABELS[r.method]} />
          <Line label="Received by" value={r.receivedBy} />
        </div>
        <p className="text-center">Thank you</p>
      </div>
    </div>
  )
}

/** Label left, value right. The label wraps for amounts; otherwise the value does (long names). */
function Line({ label, value, keepValueOnOneLine }: { label: string; value: string; keepValueOnOneLine?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className={keepValueOnOneLine ? 'min-w-0' : 'shrink-0'}>{label}</span>
      <span className={keepValueOnOneLine ? 'shrink-0' : 'min-w-0 text-right'}>{value}</span>
    </div>
  )
}
