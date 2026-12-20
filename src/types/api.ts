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

/** auth/dto/MeResponse.java */
export type Me = {
  id: number
  fullName: string
  email: string
  role: Role
  institute: InstitutePublic
}
