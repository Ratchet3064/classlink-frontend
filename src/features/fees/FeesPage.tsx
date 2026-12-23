import { ChevronLeft, ChevronRight, Receipt } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { SectionLoader } from '@/components/PageLoader'
import { Pager } from '@/components/Pager'
import { StatCard } from '@/components/StatCard'
import { TableBox } from '@/components/TableBox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCourses } from '@/features/courses/api'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { addMonths, currentMonth, formatMoney, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Invoice, InvoiceStatus } from '@/types/api'
import { useFeeSummary, useGenerateInvoices, useInvoices } from './api'
import { InvoiceStatusBadge } from './components/InvoiceStatusBadge'
import { WaiveDialog } from './components/WaiveDialog'

/** OWNER and STAFF: who has paid and who hasn't, one month at a time. */
export function FeesPage() {
  const [month, setMonth] = useState(currentMonth)
  const [courseId, setCourseId] = useState('')
  const [status, setStatus] = useState<InvoiceStatus | ''>('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [waiving, setWaiving] = useState<Invoice | null>(null)
  const q = useDebouncedValue(query, 300)
  const courses = useCourses()
  const invoices = useInvoices({ month, courseId, status, q, page })
  const generate = useGenerateInvoices()

  function changeMonth(count: number) {
    setMonth(addMonths(month, count))
    setPage(0)
    generate.reset() // hide "3 invoices created" of the other month
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fees"
        actions={
          <>
            <Link to="/fees/collect" className={buttonVariants()}>
              Collect payment
            </Link>
            <Button variant="outline" disabled={generate.isPending} onClick={() => generate.mutate(month)}>
              Create invoices for {formatMonth(month)}
            </Button>
          </>
        }
      />
      {generate.data && (
        <Alert>
          <AlertDescription>
            {generate.data.created === 0
              ? '0 invoices created: nothing was missing.'
              : `${generate.data.created} invoice(s) created.`}
          </AlertDescription>
        </Alert>
      )}
      <FormError error={generate.error} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-lg border bg-card p-0.5">
          <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => changeMonth(-1)}>
            <ChevronLeft />
          </Button>
          <span className="w-36 text-center font-medium">{formatMonth(month)}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            disabled={month > currentMonth()} // invoices can be made at most one month ahead
            onClick={() => changeMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
        <NativeSelect
          aria-label="Class"
          value={courseId}
          onChange={(e) => {
            setCourseId(e.target.value)
            setPage(0)
          }}
        >
          <option value="">All classes</option>
          {courses.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Grade {c.grade})
            </option>
          ))}
        </NativeSelect>
      </div>

      <SummaryCards month={month} courseId={courseId} />

      <div className="flex flex-wrap gap-2">
        <Input
          className="max-w-sm"
          placeholder="Search by student name or code"
          aria-label="Search invoices"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
        />
        <NativeSelect
          aria-label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as InvoiceStatus | '')
            setPage(0)
          }}
        >
          <option value="">Any status</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PAID">Paid</option>
          <option value="WAIVED">Waived</option>
        </NativeSelect>
      </div>

      {invoices.isPending && <SectionLoader />}
      <FormError error={invoices.error} />
      {invoices.data?.items.length === 0 && <EmptyState icon={Receipt}>No invoices found.</EmptyState>}
      {invoices.data && invoices.data.items.length > 0 && (
        <div>
          <TableBox>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Receipt</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.data.items.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell>
                      <Link to={`/students/${i.studentId}`} className="font-medium hover:underline">
                        {i.studentName}
                      </Link>
                      <div className="font-mono text-xs text-muted-foreground">{i.studentCode}</div>
                    </TableCell>
                    <TableCell>{i.courseName}</TableCell>
                    <TableCell className="text-right">{formatMoney(i.amount)}</TableCell>
                    <TableCell>
                      <InvoiceStatusBadge status={i.status} overdue={i.overdue} />
                      {i.waiveReason && <div className="text-xs text-muted-foreground">{i.waiveReason}</div>}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {i.paymentId && (
                        <Link to={`/receipts/${i.paymentId}`} className="font-mono hover:underline">
                          {i.receiptNo}
                        </Link>
                      )}
                    </TableCell>
                    <TableCell className="space-x-2 text-right">
                      {i.status === 'UNPAID' && (
                        <>
                          <Link
                            to={`/fees/collect?student=${i.studentId}`}
                            className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))}
                          >
                            Collect
                          </Link>
                          <Button size="sm" variant="outline" onClick={() => setWaiving(i)}>
                            Waive
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableBox>
          <Pager data={invoices.data} onChange={setPage} />
        </div>
      )}
      {waiving && <WaiveDialog invoice={waiving} onClose={() => setWaiving(null)} />}
    </div>
  )
}

/** The month's totals for one class, or for all classes added together. */
function SummaryCards({ month, courseId }: { month: string; courseId: string }) {
  const summary = useFeeSummary(month)
  if (summary.isError) return <FormError error={summary.error} />

  const rows = summary.data?.filter((row) => !courseId || row.courseId === Number(courseId)) ?? []
  const total = (key: 'expected' | 'paid' | 'waived' | 'unpaid') => rows.reduce((sum, row) => sum + row[key], 0)
  const cards = [
    { label: 'Expected', amount: total('expected') },
    { label: 'Collected', amount: total('paid') },
    { label: 'Waived', amount: total('waived') },
    { label: 'Unpaid', amount: total('unpaid') },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <StatCard key={card.label} label={card.label} value={summary.isPending ? '…' : formatMoney(card.amount)} />
      ))}
    </div>
  )
}
