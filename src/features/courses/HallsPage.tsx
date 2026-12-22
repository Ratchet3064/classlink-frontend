import { DoorOpen } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { TableBox } from '@/components/TableBox'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Hall } from '@/types/api'
import { useDeleteHall, useHalls, useSaveHall } from './api'

/** OWNER and STAFF: the rooms classes are held in. */
export function HallsPage() {
  const halls = useHalls()
  const deleteHall = useDeleteHall()
  // null = dialog closed, 'new' = adding, a Hall = editing that hall
  const [editing, setEditing] = useState<Hall | 'new' | null>(null)

  if (halls.isPending) return <PageLoader />
  if (halls.isError) return <FormError error={halls.error} />

  return (
    <div className="max-w-2xl">
      <PageHeader title="Halls" actions={<Button onClick={() => setEditing('new')}>Add hall</Button>} />
      <FormError error={deleteHall.error} />
      {halls.data.length === 0 ? (
        <EmptyState icon={DoorOpen}>No halls yet.</EmptyState>
      ) : (
        <TableBox>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {halls.data.map((hall) => (
                <TableRow key={hall.id}>
                  <TableCell className="font-medium">{hall.name}</TableCell>
                  <TableCell>{hall.capacity}</TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button size="sm" variant="outline" onClick={() => setEditing(hall)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={deleteHall.isPending}
                      onClick={() => confirm(`Delete ${hall.name}?`) && deleteHall.mutate(hall.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableBox>
      )}
      {editing && <HallDialog hall={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

function HallDialog({ hall, onClose }: { hall: Hall | null; onClose: () => void }) {
  const save = useSaveHall()
  const [name, setName] = useState(hall?.name ?? '')
  const [capacity, setCapacity] = useState(hall ? String(hall.capacity) : '')
  const errors = fieldErrorsOf(save.error)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    save.mutate({ id: hall?.id, name, capacity: Number(capacity) }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{hall ? 'Edit hall' : 'Add hall'}</DialogTitle>
          </DialogHeader>
          <FormField id="hallName" label="Name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <FormField
            id="capacity"
            label="Seats"
            type="number"
            required
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            error={errors.capacity}
          />
          <FormError error={save.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
