import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useMyMaterials } from './api'
import { MaterialList } from './components/MaterialList'

/** Notes and papers the teachers uploaded, per class the student (or a child) attends. */
export function MyMaterialsPage() {
  const materials = useMyMaterials()

  if (materials.isPending) return <PageLoader />
  if (materials.isError) return <FormError error={materials.error} />
  const withFiles = materials.data.filter((c) => c.materials.length > 0)

  return (
    <div className="max-w-2xl space-y-3">
      <PageHeader title="Materials" description="Notes and papers from your classes" />
      {withFiles.length === 0 && <p className="text-muted-foreground">No materials yet.</p>}
      {withFiles.map((c) => (
        <Card key={c.courseId} size="sm">
          <CardHeader>
            <CardTitle>{c.courseName}</CardTitle>
          </CardHeader>
          <CardContent>
            <MaterialList materials={c.materials} />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
