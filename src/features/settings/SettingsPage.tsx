import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useCurrentUser } from '@/features/auth/api'
import { toast } from '@/lib/toast'
import { useUpdateSettings } from './api'

/** The owner's institute settings. Each change is saved at once and written to the audit log. */
export function SettingsPage() {
  const me = useCurrentUser()
  const update = useUpdateSettings()

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description={me.institute.name} />
      <Card>
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label className="flex items-center gap-2 font-normal">
            <Checkbox
              checked={me.institute.showRank}
              disabled={update.isPending}
              onCheckedChange={(checked) =>
                update.mutate({ showRank: checked === true }, { onSuccess: () => toast.success('Settings saved') })
              }
            />
            Show students and parents their rank in class (e.g. "Rank 2 of 25")
          </Label>
          <p className="text-sm text-muted-foreground">
            Teachers and the office always see ranks. Students who did not sit a paper have no rank.
          </p>
          <FormError error={update.error} />
        </CardContent>
      </Card>
    </div>
  )
}
