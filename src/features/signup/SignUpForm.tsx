import { useState, type FormEvent } from 'react'
import { FormField } from '@/components/FormField'
import { InstituteTile } from '@/components/InstituteTile'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { ApiError } from '@/lib/api'
import { instituteHost, institutePageUrl } from '@/lib/tenant'
import {
  PREFIX_PATTERN,
  SLUG_PATTERN,
  suggestPrefix,
  suggestSlug,
  useSignUp,
  useSlugCheck,
  type SignUpRequest,
} from './api'

const EMPTY: SignUpRequest = {
  instituteName: '',
  slug: '',
  studentCodePrefix: '',
  ownerName: '',
  ownerEmail: '',
  ownerPassword: '',
}

export function SignUpForm() {
  const signUp = useSignUp()
  const [form, setForm] = useState<SignUpRequest>(EMPTY)
  // Until the user types their own slug / prefix, we suggest them from the institute name.
  const [slugEdited, setSlugEdited] = useState(false)
  const [prefixEdited, setPrefixEdited] = useState(false)

  const debouncedSlug = useDebouncedValue(form.slug)
  const slugCheck = useSlugCheck(debouncedSlug)
  const fieldErrors = signUp.error instanceof ApiError ? signUp.error.fieldErrors : {}

  function update(field: keyof SignUpRequest, value: string) {
    setForm((previous) => {
      const next = { ...previous, [field]: value }
      if (field === 'instituteName' && !slugEdited) next.slug = suggestSlug(value)
      if (field === 'instituteName' && !prefixEdited) next.studentCodePrefix = suggestPrefix(value)
      return next
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    signUp.mutate(form)
  }

  if (signUp.isSuccess) {
    const loginUrl = institutePageUrl(signUp.data.slug, '/login')
    return (
      <Card className="shadow-sm dark:shadow-none">
        <CardHeader className="gap-3">
          <InstituteTile name={signUp.data.name} />
          <CardTitle>{signUp.data.name} is ready</CardTitle>
          <CardDescription>
            Your institute's address is{' '}
            <span className="font-medium text-foreground">{instituteHost(signUp.data.slug)}</span>. Log in there with
            the email and password you just chose.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <a href={loginUrl} className={buttonVariants()}>
            Go to {instituteHost(signUp.data.slug)}
          </a>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-sm dark:shadow-none">
      <CardHeader className="gap-3">
        {/* Shows the new institute's letter tile as the name is typed. */}
        <InstituteTile name={form.instituteName} />
        <CardTitle>Register your institute</CardTitle>
        <CardDescription>You will be the owner and can add staff and teachers afterwards.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            id="instituteName"
            label="Institute name"
            required
            maxLength={120}
            value={form.instituteName}
            onChange={(e) => update('instituteName', e.target.value)}
            error={fieldErrors.instituteName}
          />
          <FormField
            id="slug"
            label="Web address"
            required
            maxLength={31}
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true)
              update('slug', e.target.value.toLowerCase())
            }}
            error={fieldErrors.slug ?? slugError(form.slug, debouncedSlug, slugCheck.data)}
            hint={form.slug ? <SlugHint slug={form.slug} available={slugCheck.data?.available} /> : 'e.g. royal'}
          />
          <FormField
            id="studentCodePrefix"
            label="Student code prefix"
            required
            minLength={2}
            maxLength={4}
            pattern="[A-Z]{2,4}"
            value={form.studentCodePrefix}
            onChange={(e) => {
              setPrefixEdited(true)
              update('studentCodePrefix', e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))
            }}
            error={fieldErrors.studentCodePrefix}
            hint={
              PREFIX_PATTERN.test(form.studentCodePrefix)
                ? `Student codes will look like ${form.studentCodePrefix}-00042`
                : '2 to 4 capital letters, e.g. RC'
            }
          />
          <FormField
            id="ownerName"
            label="Your name"
            required
            maxLength={120}
            autoComplete="name"
            value={form.ownerName}
            onChange={(e) => update('ownerName', e.target.value)}
            error={fieldErrors.ownerName}
          />
          <FormField
            id="ownerEmail"
            label="Your email"
            type="email"
            required
            autoComplete="email"
            value={form.ownerEmail}
            onChange={(e) => update('ownerEmail', e.target.value)}
            error={fieldErrors.ownerEmail}
          />
          <FormField
            id="ownerPassword"
            label="Password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={form.ownerPassword}
            onChange={(e) => update('ownerPassword', e.target.value)}
            error={fieldErrors.ownerPassword}
            hint="At least 8 characters"
          />
          {signUp.error && Object.keys(fieldErrors).length === 0 && (
            <Alert variant="destructive">
              <AlertDescription>{signUp.error.message}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={signUp.isPending}>
            {signUp.isPending ? 'Creating…' : 'Create institute'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

/** Client-side message for the slug field, once the user has paused typing. */
function slugError(slug: string, debouncedSlug: string, check?: { available: boolean; message: string | null }) {
  if (!slug || slug !== debouncedSlug) return undefined
  if (!SLUG_PATTERN.test(slug)) return 'Use 3 to 31 lowercase letters or digits, with single hyphens between them'
  if (check && !check.available) return check.message ?? 'Not available'
  return undefined
}

function SlugHint({ slug, available }: { slug: string; available?: boolean }) {
  return (
    <>
      {instituteHost(slug)}
      {available && <span className="text-status-good"> is available</span>}
    </>
  )
}
