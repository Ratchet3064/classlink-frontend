import type { ScanResponse } from '@/types/api'

export type ScanMessage = { tone: 'ok' | 'warning' | 'error'; title: string; detail: string }

/** What the door screen says about a scan: green, amber or red, with one clear sentence. */
export function scanMessage(scan: ScanResponse): ScanMessage {
  const name = scan.studentName ?? scan.studentCode
  switch (scan.result) {
    case 'UNKNOWN_CODE':
      return { tone: 'error', title: scan.studentCode, detail: 'Unknown student code' }
    case 'NOT_ENROLLED':
      return { tone: 'error', title: name, detail: 'Not in this class. Not marked.' }
    case 'ALREADY_MARKED':
      return { tone: 'warning', title: name, detail: `Already marked at ${scan.markedAt?.slice(11, 16)}` }
    case 'MARKED':
      if (scan.feeStatus === 'OVERDUE') return { tone: 'warning', title: name, detail: 'Present. Fees are overdue.' }
      if (scan.feeStatus === 'UNPAID') return { tone: 'warning', title: name, detail: 'Present. Fees not paid yet.' }
      return { tone: 'ok', title: name, detail: 'Present' }
  }
}
