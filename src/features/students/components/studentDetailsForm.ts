import type { StudentDetail } from '@/types/api'

/** The student's own details as typed in the form (all strings; converted on submit). */
export type StudentDetailsForm = { fullName: string; grade: string; examYear: string; school: string; phone: string }

export function emptyDetails(): StudentDetailsForm {
  return { fullName: '', grade: '11', examYear: '', school: '', phone: '' }
}

export function detailsFrom(s: StudentDetail): StudentDetailsForm {
  return {
    fullName: s.fullName,
    grade: String(s.grade),
    examYear: s.examYear ? String(s.examYear) : '',
    school: s.school ?? '',
    phone: s.phone ?? '',
  }
}

export function toDetailsInput(form: StudentDetailsForm) {
  return {
    fullName: form.fullName,
    grade: Number(form.grade),
    examYear: form.examYear ? Number(form.examYear) : null,
    school: form.school,
    phone: form.phone,
  }
}
