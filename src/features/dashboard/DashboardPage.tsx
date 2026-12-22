import { Link } from 'react-router'
import { navItemsFor } from '@/components/layout/nav'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { OwnerReports } from '@/features/reports/OwnerReports'
import { ROLE_LABELS } from '@/types/api'

/** A welcome, the owner's reports (owner only), and quick links to the pages this role can use. */
export function DashboardPage() {
  const me = useCurrentUser()
  const links = navItemsFor(me.role).filter((item) => item.to !== '/')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {me.fullName}</h1>
        <p className="text-muted-foreground">
          {me.institute.name} · {ROLE_LABELS[me.role]}
        </p>
      </div>
      {me.role === 'OWNER' && <OwnerReports />}
      {me.role === 'OWNER' && <h2 className="pt-2 text-lg font-semibold">Go to</h2>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((item) => (
          <Link key={item.to} to={item.to}>
            <Card className="h-full transition-colors hover:bg-muted">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <item.icon className="size-4" />
                  {item.label}
                </CardTitle>
                <CardDescription>{DESCRIPTIONS[item.to]}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

const DESCRIPTIONS: Record<string, string> = {
  '/students': 'Register students, link parents, enrol in classes, print cards',
  '/classes': 'Classes, timetables, papers, marks and materials',
  '/sessions': 'Today at the institute: door screen, attendance, moved and cancelled classes',
  '/at-risk': 'Students who may be falling behind, and why',
  '/my-attendance': 'Which classes were attended',
  '/my-results': "Marks, class averages, feedback and the teacher's monthly summaries",
  '/my-materials': 'Notes and papers from the teachers',
  '/timetable': 'Your classes each week',
  '/fees': 'Who has paid and who has not, month by month',
  '/fees/collect': 'Take a payment and print the receipt',
  '/my-fees': 'Paid and unpaid class fees',
  '/notifications': 'Absences, results, progress summaries, cancelled and moved classes, overdue fees',
  '/halls': 'Rooms where classes are held',
  '/staff': 'Office staff and teacher accounts',
  '/audit-log': 'Who changed what, when and why',
  '/settings': 'What students and parents see',
  '/account/password': 'Change your password',
}
