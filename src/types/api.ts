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
  /** Start of this institute's student codes, e.g. VA in VA-00042. */
  studentCodePrefix: string
  /** Students and parents see their rank in class (the owner's setting). */
  showRank: boolean
  /** A public demo institute: rebuilt every night, passwords can't be changed. */
  demo: boolean
  /** The one-click logins on the demo login page (empty for other institutes). */
  demoLogins: DemoLogin[]
  /** The shared demo password (null for other institutes). */
  demoPassword: string | null
}

/** demo/DemoLogins.java (Login). login: an email or a student code. */
export type DemoLogin = {
  role: Role
  label: string
  login: string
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

// ---- Sessions: the real dates on which classes are held (course/dto) ----

export type SessionStatus = 'SCHEDULED' | 'CANCELLED' | 'CLOSED'

/** course/dto/SessionResponse.java. present, marked and expected are numbers of students. */
export type ClassSession = {
  id: number
  courseId: number
  courseName: string
  teacherName: string
  hallId: number | null
  hallName: string | null
  date: string
  startTime: string
  endTime: string
  status: SessionStatus
  moved: boolean
  scheduledDate: string
  scheduledStart: string
  note: string | null
  present: number
  marked: number
  expected: number
  /** The day is over, nobody was marked and it was not cancelled. */
  notMarked: boolean
}

/** course/dto/UpcomingSession.java. studentName is only set for parents. */
export type UpcomingSession = {
  id: number
  courseName: string
  hallName: string | null
  date: string
  startTime: string
  endTime: string
  status: SessionStatus
  moved: boolean
  scheduledDate: string
  scheduledStart: string
  note: string | null
  studentName: string | null
}

/** course/dto/MoveSessionRequest.java */
export type MoveSessionRequest = {
  date: string
  startTime: string
  endTime: string
  hallId: number | null
  reason: string
}

// ---- Attendance (attendance/dto) ----

export type AttendanceStatus = 'PRESENT' | 'ABSENT'

/** attendance/dto/ScanResponse.java. feeStatus is null for teachers. */
export type ScanResponse = {
  result: 'MARKED' | 'ALREADY_MARKED' | 'NOT_ENROLLED' | 'UNKNOWN_CODE'
  studentId: number | null
  studentCode: string
  studentName: string | null
  markedAt: string | null
  feeStatus: 'NONE' | 'UNPAID' | 'OVERDUE' | null
}

/** attendance/dto/RosterEntry.java. status is null when the student is not marked yet. */
export type RosterEntry = {
  studentId: number
  studentCode: string
  studentName: string
  status: AttendanceStatus | null
  method: 'DOOR' | 'MANUAL' | 'AUTO' | null
  markedAt: string | null
}

/** attendance/dto/CourseAttendance.java. studentName is only set for parents. */
export type CourseAttendance = {
  studentId: number
  studentName: string | null
  courseId: number
  courseName: string
  present: number
  total: number
  sessions: { sessionId: number; date: string; startTime: string; status: AttendanceStatus }[]
}

// ---- Notifications (notification/dto) ----

export type NotificationType =
  | 'ABSENT'
  | 'ABSENCE_CORRECTED'
  | 'FEES_OVERDUE'
  | 'SESSION_CANCELLED'
  | 'SESSION_MOVED'
  | 'RESULTS_RELEASED'
  | 'PROGRESS_SUMMARY'

/** notification/dto/NotificationResponse.java */
export type AppNotification = {
  id: number
  type: NotificationType
  title: string
  body: string
  createdAt: string
  read: boolean
}

// ---- Papers, marks and results (exam/dto). Scores are in half marks; null = absent. ----

/** exam/dto/PaperResponse.java. sat = students with a mark; average, highest, lowest are null when nobody sat. */
export type Paper = {
  id: number
  courseId: number
  courseName: string
  title: string
  heldOn: string
  maxMarks: number
  released: boolean
  releasedAt: string | null
  sat: number
  average: number | null
  highest: number | null
  lowest: number | null
}

/** exam/dto/PaperRequest.java */
export type PaperRequest = { title: string; heldOn: string; maxMarks: number }

/** exam/dto/MarkRow.java */
export type MarkRow = {
  studentId: number
  studentCode: string
  studentName: string
  score: number | null
  feedback: string | null
}

/** exam/dto/MarksGrid.java */
export type MarksGrid = { paper: Paper; rows: MarkRow[] }

/** exam/dto/SaveMarksRequest.java */
export type SaveMarksRequest = { marks: { studentId: number; score: number | null; feedback: string | null }[] }

/** exam/dto/PaperResult.java. rank is null when absent or when ranks are not shown. */
export type PaperResult = {
  paperId: number
  title: string
  heldOn: string
  maxMarks: number
  released: boolean
  score: number | null
  percent: number | null
  classAverage: number | null
  classAveragePercent: number | null
  rank: number | null
  sat: number
  feedback: string | null
}

/** exam/dto/CourseResults.java. papers oldest first; summaries (approved only) newest month first. */
export type CourseResults = {
  courseId: number
  courseName: string
  studentId: number
  studentName: string
  papers: PaperResult[]
  summaries: { month: string; content: string; approvedAt: string; demoExample: boolean }[]
}

// ---- AI drafts (ai/dto). The AI only writes drafts; a teacher decides what happens to them. ----

export type AiDraftType = 'RISK_EXPLANATION' | 'PROGRESS_SUMMARY' | 'FEEDBACK' | 'PAPER'
export type AiDraftStatus = 'DRAFT' | 'APPROVED' | 'REJECTED'

/**
 * ai/dto/AiStatus.java. sample: fixed sample texts instead of the AI (APP_AI_FAKE).
 * usedToday / dailyLimit: AI texts this institute made today, and how many it may.
 */
export type AiStatus = { available: boolean; sample: boolean; usedToday: number; dailyLimit: number }

/** ai/dto/AiDraftResponse.java. input: the facts (JSON) the AI was given. */
export type AiDraft = {
  id: number
  type: AiDraftType
  status: AiDraftStatus
  courseId: number | null
  studentId: number | null
  studentName: string | null
  paperId: number | null
  month: string | null
  title: string
  input: Record<string, unknown>
  content: string
  /** Pre-written for the demo institute (not by the AI). */
  demoExample: boolean
  createdAt: string
  reviewedAt: string | null
}

/** ai/dto/AtRiskStudent.java. explanation: the newest one this user asked for. */
export type AtRiskStudent = {
  studentId: number
  studentCode: string
  fullName: string
  grade: number
  courses: string[]
  score: number
  reasons: string[]
  explanation: { id: number; content: string; createdAt: string } | null
}

/** ai/dto/PaperDraftRequest.java */
export type PaperDraftRequest = { topic: string; questions: number; maxMarks: number; notes: string | null }

// ---- Materials (material/dto) ----

/** material/dto/MaterialResponse.java */
export type Material = {
  id: number
  courseId: number
  title: string
  fileName: string
  contentType: string
  sizeBytes: number
  createdAt: string
}

/** material/dto/CourseMaterials.java */
export type CourseMaterials = { courseId: number; courseName: string; materials: Material[] }

// ---- Reports (report/dto/OwnerDashboard.java). Percentages: one decimal, null = nothing to count. ----

/** report/dto/OwnerDashboard.java. income: cash received by payment date, months oldest first. */
export type OwnerDashboard = {
  headline: {
    receivedThisMonth: number
    unpaid: number
    overdue: number
    activeStudents: number
    attendancePercent: number | null
  }
  income: {
    months: string[]
    totals: number[]
    courses: { courseId: number; courseName: string; amounts: number[] }[]
  }
  unpaid: { courseId: number; courseName: string; invoices: number; amount: number; overdue: number }[]
  attendance: {
    weeks: { weekStart: string; marked: number; percent: number | null }[]
    courses: { courseId: number; courseName: string; lastFourWeeks: number | null; previousFourWeeks: number | null }[]
  }
  results: {
    courseId: number
    courseName: string
    papers: number
    averagePercent: number
    latestTitle: string
    latestHeldOn: string
    latestAveragePercent: number
  }[]
}
