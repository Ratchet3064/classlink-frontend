import { CalendarCheck, GraduationCap, Receipt, Users } from 'lucide-react'
import { BrandBackdrop } from '@/components/BrandBackdrop'
import { SignUpForm } from './SignUpForm'

const FEATURES = [
  { icon: Receipt, title: 'Fees', text: 'Know exactly who has paid each month, and print receipts.' },
  { icon: CalendarCheck, title: 'Attendance', text: 'Scan a student card at the door. Parents are told about absences.' },
  { icon: GraduationCap, title: 'Results', text: 'Papers, marks and progress over time, for teachers, students and parents.' },
  { icon: Users, title: 'Everyone connected', text: 'Owners, office staff, teachers, students and parents in one place.' },
]

/** The platform site (classlink.asell.me): what ClassLink is, and sign-up for a new institute. */
export function LandingPage() {
  return (
    <BrandBackdrop>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-6 pb-12 lg:grid-cols-2 lg:pt-12 lg:pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
        <section className="space-y-6">
          <h1 className="text-4xl font-semibold tracking-tight">Run your tuition institute in one place.</h1>
          <p className="text-lg text-muted-foreground">
            Classes, fees, attendance and results, with a separate, private space for every institute.
          </p>
          <ul className="grid gap-4 rounded-xl bg-card p-5 shadow-sm ring-1 ring-foreground/10 sm:grid-cols-2 dark:shadow-none">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex gap-3">
                <feature.icon className="mt-0.5 size-5 shrink-0" />
                <div>
                  <p className="font-medium">{feature.title}</p>
                  <p className="text-sm text-muted-foreground">{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <SignUpForm />
        </section>
      </div>
    </BrandBackdrop>
  )
}
