import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getTenantSlug, platformPageUrl } from '@/lib/tenant'

export function InstituteNotFoundPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Institute not found</CardTitle>
          <CardDescription>
            There is no institute at <span className="font-medium text-foreground">{getTenantSlug()}</span>. Check the
            address, or{' '}
            <a href={platformPageUrl()} className="underline">
              register your institute on ClassLink
            </a>
            .
          </CardDescription>
        </CardHeader>
      </Card>
    </main>
  )
}
