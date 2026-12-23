import { CircleCheck, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useStudent } from '@/features/students/api'
import { formatMoney, formatMonth } from '@/lib/format'
import { toast } from '@/lib/toast'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/types/api'
import { useFindStudent, usePay, useStudentInvoices } from './api'
import { InvoiceStatusBadge } from './components/InvoiceStatusBadge'

/**
 * The counter screen: find the student, tick invoices, take the money, print the receipt.
 * A USB QR scanner acts like a keyboard: it types the student code and presses Enter.
 * The chosen student is in the URL (?student=5), so other pages can link straight to them.
 */
export function CollectFeesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const studentId = Number(searchParams.get('student')) || null
  const [text, setText] = useState('')
  const find = useFindStudent()

  function choose(id: number) {
    setSearchParams({ student: String(id) })
    setText('')
    find.reset()
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault()
    const wanted = text.trim()
    if (!wanted) return
    find.mutate(wanted, {
      onSuccess: ({ items }) => {
        const exact = items.find((s) => s.studentCode.toLowerCase() === wanted.toLowerCase())
        if (exact) choose(exact.id)
        else if (items.length === 1) choose(items[0].id)
        // otherwise the matches are listed below, to pick from
      },
    })
  }

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Collect fees" description="Scan the student card, or type a student code or name." />
      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          autoFocus
          placeholder="Student code or name"
          aria-label="Student code or name"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" disabled={find.isPending}>
          Find
        </Button>
      </form>
      <FormError error={find.error} />
      {find.data?.items.length === 0 && <EmptyState icon={Search}>No student matches.</EmptyState>}
      {find.data && find.data.items.length > 1 && (
        <ul className="divide-y rounded-md border">
          {find.data.items.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => choose(s.id)}
              >
                <span className="font-mono">{s.studentCode}</span> · {s.fullName} · Grade {s.grade}
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* Only shown when no search is open, so money is never taken for the previous student by mistake.
          key: every student starts with fresh ticks. */}
      {studentId && find.isIdle && <PaymentForm key={studentId} studentId={studentId} />}
    </div>
  )
}

function PaymentForm({ studentId }: { studentId: number }) {
  const navigate = useNavigate()
  const student = useStudent(studentId)
  const invoices = useStudentInvoices(studentId)
  const pay = usePay()
  const [method, setMethod] = useState<PaymentMethod>('CASH')
  // Everything starts ticked, so we only remember what the user unticked.
  const [unticked, setUnticked] = useState<number[]>([])

  if (student.isPending || invoices.isPending) return <PageLoader />
  if (student.isError) return <FormError error={student.error} />
  if (invoices.isError) return <FormError error={invoices.error} />

  const unpaid = invoices.data.filter((i) => i.status === 'UNPAID')
  const chosen = unpaid.filter((i) => !unticked.includes(i.id))
  const total = chosen.reduce((sum, i) => sum + i.amount, 0)

  function toggle(id: number) {
    setUnticked(unticked.includes(id) ? unticked.filter((other) => other !== id) : [...unticked, id])
  }

  function handlePay(event: FormEvent) {
    event.preventDefault()
    pay.mutate(
      { studentId, invoiceIds: chosen.map((i) => i.id), method },
      {
        onSuccess: (receipt) => {
          toast.success('Payment taken', `Receipt ${receipt.receiptNo}`)
          navigate(`/receipts/${receipt.id}`)
        },
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Link to={`/students/${studentId}`} className="hover:underline">
            {student.data.fullName}
          </Link>
        </CardTitle>
        <CardDescription>
          <span className="font-mono">{student.data.studentCode}</span> · Grade {student.data.grade}
          {!student.data.active && ' · Inactive'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormError error={pay.error} />
        {unpaid.length === 0 ? (
          <EmptyState icon={CircleCheck} compact>Nothing to pay.</EmptyState>
        ) : (
          <form onSubmit={handlePay} className="space-y-4">
            <div className="divide-y">
              {unpaid.map((i) => (
                <label key={i.id} className="flex cursor-pointer items-center gap-3 py-2 text-sm">
                  <Checkbox checked={!unticked.includes(i.id)} onCheckedChange={() => toggle(i.id)} />
                  <span className="flex-1">
                    <span className="font-medium">{i.courseName}</span>
                    <span className="text-muted-foreground"> · {formatMonth(i.month)}</span>
                  </span>
                  {i.overdue && <InvoiceStatusBadge status={i.status} overdue />}
                  <span className="w-28 text-right">{formatMoney(i.amount)}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-between border-t pt-3 text-lg font-semibold">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
            <SelectField
              id="method"
              label="Payment method"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>
            <Button type="submit" className="w-full" disabled={pay.isPending || chosen.length === 0}>
              Take payment
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
