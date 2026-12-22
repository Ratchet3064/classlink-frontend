import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useUploadMaterial } from '../api'

/** Title + one PDF, JPEG or PNG file of at most 20 MB. The backend checks the type and size again. */
export function UploadMaterialDialog({ courseId, onClose }: { courseId: number; onClose: () => void }) {
  const upload = useUploadMaterial()
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const tooBig = file !== null && file.size > 20 * 1024 * 1024

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (file && !tooBig) upload.mutate({ courseId, title, file }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Upload material</DialogTitle>
            <DialogDescription>Students and parents of this class can download it.</DialogDescription>
          </DialogHeader>
          <FormField
            id="materialTitle"
            label="Title"
            required
            maxLength={150}
            placeholder="e.g. Unit 3 notes"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <FormField
            id="materialFile"
            label="File"
            type="file"
            required
            accept="application/pdf,image/jpeg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            error={tooBig ? 'Files can be at most 20 MB' : undefined}
            hint="PDF, JPEG or PNG, at most 20 MB."
          />
          <FormError error={upload.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={upload.isPending || tooBig}>
              {upload.isPending ? 'Uploading…' : 'Upload'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
