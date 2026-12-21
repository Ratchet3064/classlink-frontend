import type { ParentInput, UserAccount } from '@/types/api'

export type ParentMode = 'none' | 'existing' | 'new'

export type ParentForm = {
  mode: ParentMode
  existing: UserAccount | null
  newParent: { fullName: string; email: string; phone: string; password: string }
}

export function emptyParentForm(mode: ParentMode = 'none'): ParentForm {
  return { mode, existing: null, newParent: { fullName: '', email: '', phone: '', password: '' } }
}

/** What the backend expects: an existing parent's id, a new parent, or neither. */
export function toParentInput(form: ParentForm): ParentInput {
  if (form.mode === 'existing' && form.existing) return { existingParentId: form.existing.id }
  if (form.mode === 'new') return { newParent: form.newParent }
  return {}
}
