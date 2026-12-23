import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { AtRiskPage } from '@/features/ai/AtRiskPage'
import { PaperDraftPrintPage } from '@/features/ai/PaperDraftPrintPage'
import { PaperDraftsPage } from '@/features/ai/PaperDraftsPage'
import { SummariesPage } from '@/features/ai/SummariesPage'
import { AuditLogPage } from '@/features/audit/AuditLogPage'
import { MyAttendancePage } from '@/features/attendance/MyAttendancePage'
import { ChangePasswordPage } from '@/features/auth/ChangePasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { CourseDetailPage } from '@/features/courses/CourseDetailPage'
import { CourseFormPage } from '@/features/courses/CourseFormPage'
import { CoursesPage } from '@/features/courses/CoursesPage'
import { HallsPage } from '@/features/courses/HallsPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { CollectFeesPage } from '@/features/fees/CollectFeesPage'
import { FeesPage } from '@/features/fees/FeesPage'
import { MyFeesPage } from '@/features/fees/MyFeesPage'
import { ReceiptPage } from '@/features/fees/ReceiptPage'
import { HealthPage } from '@/features/health/HealthPage'
import { MyMaterialsPage } from '@/features/materials/MyMaterialsPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { PaperPage } from '@/features/papers/PaperPage'
import { MyResultsPage } from '@/features/results/MyResultsPage'
import { StudentProgressPage } from '@/features/results/StudentProgressPage'
import { DoorPage } from '@/features/attendance/DoorPage'
import { SessionDetailPage } from '@/features/sessions/SessionDetailPage'
import { SessionsPage } from '@/features/sessions/SessionsPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { LandingPage } from '@/features/signup/LandingPage'
import { StaffPage } from '@/features/staff/StaffPage'
import { RegisterStudentPage } from '@/features/students/RegisterStudentPage'
import { StudentCardPage } from '@/features/students/StudentCardPage'
import { StudentDetailPage } from '@/features/students/StudentDetailPage'
import { StudentsPage } from '@/features/students/StudentsPage'
import { TimetablePage } from '@/features/timetable/TimetablePage'
import { getTenantSlug } from '@/lib/tenant'
import { InstituteGate } from './InstituteGate'
import { RequireAuth } from './RequireAuth'
import { RequireRole } from './RequireRole'

/** classlink.asell.me: landing page with institute sign-up. */
const platformRoutes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },
  { path: '/status', element: <HealthPage /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

/**
 * <slug>.classlink.asell.me: the institute's app. RequireRole only hides pages in the UI;
 * the backend checks the role again on every request.
 */
const instituteRoutes: RouteObject[] = [
  { path: '/status', element: <HealthPage /> },
  {
    element: <InstituteGate />, // 404 page if the institute doesn't exist
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RequireAuth />, // everything below needs a logged-in user
        children: [
          {
            element: <AppShell />, // top bar + role-filtered menu
            children: [
              { path: '/', element: <DashboardPage /> },
              { path: '/account/password', element: <ChangePasswordPage /> },
              {
                element: <RequireRole roles={['OWNER', 'STAFF']} />,
                children: [
                  { path: '/students', element: <StudentsPage /> },
                  { path: '/students/new', element: <RegisterStudentPage /> },
                  { path: '/students/:id', element: <StudentDetailPage /> },
                  { path: '/students/:id/card', element: <StudentCardPage /> },
                  { path: '/classes/new', element: <CourseFormPage /> },
                  { path: '/classes/:id/edit', element: <CourseFormPage /> },
                  { path: '/halls', element: <HallsPage /> },
                  { path: '/fees', element: <FeesPage /> },
                  { path: '/fees/collect', element: <CollectFeesPage /> },
                  { path: '/receipts/:id', element: <ReceiptPage /> },
                ],
              },
              {
                element: <RequireRole roles={['OWNER', 'STAFF', 'TEACHER']} />,
                children: [
                  { path: '/classes', element: <CoursesPage /> },
                  { path: '/classes/:id', element: <CourseDetailPage /> },
                  { path: '/sessions', element: <SessionsPage /> },
                  { path: '/sessions/:id', element: <SessionDetailPage /> },
                  { path: '/sessions/:id/door', element: <DoorPage /> },
                  { path: '/papers/:id', element: <PaperPage /> },
                  { path: '/classes/:id/students/:studentId/results', element: <StudentProgressPage /> },
                  { path: '/at-risk', element: <AtRiskPage /> },
                ],
              },
              {
                // AI drafts for a class: the owner and the class's teacher (the backend checks the class).
                element: <RequireRole roles={['OWNER', 'TEACHER']} />,
                children: [
                  { path: '/classes/:id/summaries', element: <SummariesPage /> },
                  { path: '/classes/:id/paper-drafts', element: <PaperDraftsPage /> },
                  { path: '/paper-drafts/:id/print', element: <PaperDraftPrintPage /> },
                ],
              },
              {
                element: <RequireRole roles={['TEACHER', 'STUDENT', 'PARENT']} />,
                children: [{ path: '/timetable', element: <TimetablePage /> }],
              },
              {
                element: <RequireRole roles={['STUDENT', 'PARENT']} />,
                children: [
                  { path: '/my-fees', element: <MyFeesPage /> },
                  { path: '/my-attendance', element: <MyAttendancePage /> },
                  { path: '/my-results', element: <MyResultsPage /> },
                  { path: '/my-materials', element: <MyMaterialsPage /> },
                  { path: '/notifications', element: <NotificationsPage /> },
                ],
              },
              {
                element: <RequireRole roles={['OWNER']} />,
                children: [
                  { path: '/staff', element: <StaffPage /> },
                  { path: '/audit-log', element: <AuditLogPage /> },
                  { path: '/settings', element: <SettingsPage /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

// The same app serves both: the host name decides which set of pages exists.
export const router = createBrowserRouter(getTenantSlug() ? instituteRoutes : platformRoutes)
