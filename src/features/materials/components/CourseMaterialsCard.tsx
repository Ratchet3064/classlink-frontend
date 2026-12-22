import { FolderOpen } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCourseMaterials, useDeleteMaterial } from '../api'
import { MaterialList } from './MaterialList'
import { UploadMaterialDialog } from './UploadMaterialDialog'

/** A class's materials on the class's page. The owner and the class's teacher upload and delete. */
export function CourseMaterialsCard({ courseId, canChange }: { courseId: number; canChange: boolean }) {
  const materials = useCourseMaterials(courseId)
  const remove = useDeleteMaterial()
  const [uploading, setUploading] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Materials</CardTitle>
        {canChange && (
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => setUploading(true)}>
              Upload
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {materials.isPending && <SectionLoader />}
        <FormError error={materials.error ?? remove.error} />
        {materials.data?.length === 0 && <EmptyState icon={FolderOpen} compact>No materials yet.</EmptyState>}
        {materials.data && (
          <MaterialList
            materials={materials.data}
            onDelete={canChange ? (m) => confirm(`Delete ${m.title}?`) && remove.mutate(m.id) : undefined}
          />
        )}
      </CardContent>
      {uploading && <UploadMaterialDialog courseId={courseId} onClose={() => setUploading(false)} />}
    </Card>
  )
}
