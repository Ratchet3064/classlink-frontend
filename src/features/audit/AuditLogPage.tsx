import { History } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Pager } from '@/components/Pager'
import { TableBox } from '@/components/TableBox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime } from '@/lib/format'
import { useAuditLog } from './api'
import { describeAction, describeChanges, describeSubject } from './describe'

/** OWNER: who changed something sensitive, when, and why. Nobody can edit or delete entries. */
export function AuditLogPage() {
  const [page, setPage] = useState(0)
  const log = useAuditLog(page)

  if (log.isPending) return <PageLoader />
  if (log.isError) return <FormError error={log.error} />

  return (
    <div>
      <PageHeader title="Audit log" description="Waived fees, changed sessions and attendance, and account changes, newest first" />
      {log.data.items.length === 0 ? (
        <EmptyState icon={History}>Nothing recorded yet.</EmptyState>
      ) : (
        <TableBox>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Who</TableHead>
                <TableHead>What</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {log.data.items.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{formatDateTime(entry.createdAt)}</TableCell>
                  <TableCell>{entry.actorName}</TableCell>
                  <TableCell className="min-w-48 whitespace-normal">
                    <div className="font-medium">{describeAction(entry)}</div>
                    <div className="text-muted-foreground">{describeSubject(entry)}</div>
                  </TableCell>
                  <TableCell className="min-w-56 whitespace-normal">
                    {describeChanges(entry).map((change) => (
                      <div key={change}>{change}</div>
                    ))}
                  </TableCell>
                  <TableCell className="min-w-48 whitespace-normal">{entry.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableBox>
      )}
      <Pager data={log.data} onChange={setPage} />
    </div>
  )
}
