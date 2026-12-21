// Shapes of the JSON the backend sends. Keep in sync with the Java DTO records.

export type Role = 'OWNER' | 'STAFF' | 'TEACHER' | 'STUDENT' | 'PARENT'

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Owner',
  STAFF: 'Office staff',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
  PARENT: 'Parent',
}

/** tenant/dto/InstitutePublic.java */
export type InstitutePublic = {
  slug: string
  name: string
}

/** auth/dto/MeResponse.java. email is null for a student who logs in with their student code. */
export type Me = {
  id: number
  fullName: string
  email: string | null
  role: Role
  institute: InstitutePublic
}

/** common/PageResponse.java. page counts from 0. */
export type Page<T> = {
  items: T[]
  page: number
  totalPages: number
  totalItems: number
}

// ---- Accounts (user/dto) ----

/** user/dto/UserResponse.java */
export type UserAccount = {
  id: number
  fullName: string
  email: string | null
  phone: string | null
  role: Role
  active: boolean
}

/** user/dto/UserSummary.java */
export type UserSummary = { id: number; fullName: string }

// ---- Halls and classes (course/dto). A "course" in code is a "Class" in the UI. ----

/** course/dto/HallResponse.java */
export type Hall = { id: number; name: string; capacity: number }

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export const DAYS: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

export const DAY_LABELS: Record<DayOfWeek, string> = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
}

/** course/dto/ScheduleSlot.java. Times are "HH:mm". */
export type ScheduleSlot = { dayOfWeek: DayOfWeek; startTime: string; endTime: string }

/** course/dto/CourseResponse.java */
export type Course = {
  id: number
  name: string
  subject: string
  grade: number
  teacher: UserSummary
  hall: Hall | null
  monthlyFee: number
  active: boolean
  schedule: ScheduleSlot[]
}

/** course/dto/CourseRequest.java */
export type CourseRequest = {
  name: string
  subject: string
  grade: number
  teacherId: number
  hallId: number | null
  monthlyFee: number
  schedule: ScheduleSlot[]
}

// ---- Students (student/dto) ----

/** student/dto/StudentListItem.java */
export type StudentListItem = {
  id: number
  studentCode: string
  fullName: string
  grade: number
  examYear: number | null
  school: string | null
  phone: string | null
  parentName: string | null
  active: boolean
}

/** student/dto/EnrollmentResponse.java */
export type Enrollment = {
  id: number
  courseId: number
  courseName: string
  subject: string
  status: 'ACTIVE' | 'LEFT'
  enrolledOn: string
  leftOn: string | null
}

/** student/dto/StudentDetail.java */
export type StudentDetail = {
  id: number
  studentCode: string
  fullName: string
  grade: number
  examYear: number | null
  school: string | null
  phone: string | null
  active: boolean
  parent: UserAccount | null
  login: UserAccount | null
  enrollments: Enrollment[]
}

/** student/dto/StudentDetailsInput.java */
export type StudentDetailsInput = {
  fullName: string
  grade: number
  examYear: number | null
  school: string
  phone: string
}

/** student/dto/ParentInput.java: an existing parent, a new one, or neither (no parent). */
export type ParentInput = {
  existingParentId?: number
  newParent?: { fullName: string; email: string; phone: string; password: string }
}

/** student/dto/StudentLoginInput.java */
export type StudentLoginInput = { email: string; password: string }

/** student/dto/CourseStudentResponse.java */
export type CourseStudent = {
  studentId: number
  studentCode: string
  fullName: string
  grade: number
  enrolledOn: string
}

/** student/dto/TimetableEntry.java. studentName is only set for parents. */
export type TimetableEntry = {
  dayOfWeek: DayOfWeek
  startTime: string
  endTime: string
  courseId: number
  courseName: string
  subject: string
  hallName: string | null
  teacherName: string
  studentName: string | null
}

// ---- Fees (fee/dto). A month is "YYYY-MM". ----

export type InvoiceStatus = 'UNPAID' | 'PAID' | 'WAIVED'

/** fee/dto/InvoiceResponse.java. overdue: unpaid after the 10th or 7 days after the invoice date, whichever is later. */
export type Invoice = {
  id: number
  studentId: number
  studentCode: string
  studentName: string
  courseId: number
  courseName: string
  month: string
  amount: number
  status: InvoiceStatus
  overdue: boolean
  waiveReason: string | null
  paymentId: number | null
  receiptNo: string | null
}

/** fee/dto/MyInvoiceResponse.java. studentName is only set for parents. */
export type MyInvoice = {
  id: number
  studentName: string | null
  courseName: string
  month: string
  amount: number
  status: InvoiceStatus
  overdue: boolean
  receiptNo: string | null
  paidOn: string | null
}

/** fee/dto/CourseFeeSummary.java. expected = paid + waived + unpaid. */
export type CourseFeeSummary = {
  courseId: number
  courseName: string
  invoices: number
  expected: number
  paid: number
  waived: number
  unpaid: number
}

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER'

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank transfer',
}

/** fee/dto/PaymentRequest.java */
export type PaymentRequest = { studentId: number; invoiceIds: number[]; method: PaymentMethod }

/** fee/dto/ReceiptResponse.java */
export type Receipt = {
  id: number
  receiptNo: string
  instituteName: string
  studentId: number
  studentCode: string
  studentName: string
  lines: { courseName: string; month: string; amount: number }[]
  total: number
  method: PaymentMethod
  paidAt: string
  receivedBy: string
}

// ---- Audit log ----

/** audit/dto/AuditLogResponse.java. oldValue and newValue are JSON text. */
export type AuditLogEntry = {
  id: number
  createdAt: string
  actorName: string | null
  action: string
  entityType: string
  entityId: number
  entityName: string | null
  oldValue: string | null
  newValue: string | null
  reason: string | null
}
