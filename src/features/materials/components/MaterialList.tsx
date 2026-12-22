import { Download, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDateTime, formatFileSize } from '@/lib/format'
import type { Material } from '@/types/api'
import { materialFileUrl } from '../api'

/** Materials with a download link each, and a delete button when onDelete is given. */
export function MaterialList({ materials, onDelete }: { materials: Material[]; onDelete?: (m: Material) => void }) {
  return (
    <ul className="divide-y text-sm">
      {materials.map((m) => (
        <li key={m.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
          <div className="min-w-0 flex-1">
            <a href={materialFileUrl(m.id)} className="font-medium hover:underline">
              {m.title}
            </a>
            <p className="truncate text-muted-foreground">
              {m.fileName} · {formatFileSize(m.sizeBytes)} · {formatDateTime(m.createdAt)}
            </p>
          </div>
          <a href={materialFileUrl(m.id)} aria-label={`Download ${m.title}`} className="text-muted-foreground hover:text-foreground">
            <Download className="size-4" />
          </a>
          {onDelete && (
            <Button size="icon-sm" variant="ghost" aria-label={`Delete ${m.title}`} onClick={() => onDelete(m)}>
              <Trash2 />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
