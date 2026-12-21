import { useState } from 'react'
import { Link } from 'react-router'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useStudents } from './api'

/** OWNER and STAFF: find students by name, code or phone. */
export function StudentsPage() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const debouncedQuery = useDebouncedValue(query, 300)
  const students = useStudents(debouncedQuery, page)

  return (
    <div>
      <PageHeader
        title="Students"
        actions={
          <Link to="/students/new" className={buttonVariants()}>
            Register student
          </Link>
        }
      />
      <Input
        className="mb-4 max-w-sm"
        placeholder="Search by name, student code or phone"
        aria-label="Search students"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setPage(0)
        }}
      />
      {students.isPending && <PageLoader />}
      {students.isError && <FormError error={students.error} />}
      {students.data && (
        <>
          {students.data.items.length === 0 ? (
            <p className="text-muted-foreground">{query ? 'No student matches your search.' : 'No students yet.'}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Grade</TableHead>
                  <TableHead className="hidden md:table-cell">School</TableHead>
                  <TableHead className="hidden md:table-cell">Phone</TableHead>
                  <TableHead className="hidden lg:table-cell">Parent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.data.items.map((s) => (
                  <TableRow key={s.id} className={s.active ? undefined : 'text-muted-foreground'}>
                    <TableCell className="font-mono">{s.studentCode}</TableCell>
                    <TableCell>
                      <Link to={`/students/${s.id}`} className="font-medium hover:underline">
                        {s.fullName}
                      </Link>{' '}
                      {!s.active && <Badge variant="outline">Inactive</Badge>}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{s.grade}</TableCell>
                    <TableCell className="hidden md:table-cell">{s.school}</TableCell>
                    <TableCell className="hidden md:table-cell">{s.phone}</TableCell>
                    <TableCell className="hidden lg:table-cell">{s.parentName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {students.data.totalPages > 1 && (
            <div className="mt-4 flex items-center gap-3 text-sm">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <span>
                Page {page + 1} of {students.data.totalPages} ({students.data.totalItems} students)
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= students.data.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
