import type { TrainingRecord, WorkshopRecord } from './types'

const STORAGE_KEY = 'ticketlab.records.v1'
const WORKSHOP_STORAGE_KEY = 'ticketlab.workshop.records.v1'

interface StoredRecords {
  version: 1
  records: TrainingRecord[]
}

interface StoredWorkshopRecords {
  version: 1
  records: WorkshopRecord[]
}

export function loadRecords(): TrainingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredRecords
    return parsed.version === 1 && Array.isArray(parsed.records) ? parsed.records : []
  } catch {
    return []
  }
}

export function saveRecord(record: TrainingRecord) {
  const records = [record, ...loadRecords()].slice(0, 50)
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, records } satisfies StoredRecords))
  return records
}

export function clearRecords() {
  localStorage.removeItem(STORAGE_KEY)
}

export function loadWorkshopRecords(): WorkshopRecord[] {
  try {
    const raw = localStorage.getItem(WORKSHOP_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredWorkshopRecords
    return parsed.version === 1 && Array.isArray(parsed.records) ? parsed.records : []
  } catch {
    return []
  }
}

export function saveWorkshopRecord(record: WorkshopRecord) {
  const records = [record, ...loadWorkshopRecords()].slice(0, 50)
  localStorage.setItem(WORKSHOP_STORAGE_KEY, JSON.stringify({ version: 1, records } satisfies StoredWorkshopRecords))
  return records
}

export function clearWorkshopRecords() {
  localStorage.removeItem(WORKSHOP_STORAGE_KEY)
}
