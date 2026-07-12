export interface EmployeeRecord {
  /** Unique Identifier: ID Card Info / Employee Number */
  id: string;
  /** Personal Information: Full Name */
  fullName: string;
  /** Contact Information: Phone number(s) */
  phones: string[];
  /** Contact Information: Corporate email address */
  emailCorporate: string;
  /** Contact Information: Personal email address */
  emailPersonal: string;
  /** Location Data: Full residential address */
  address: string;
  /** Demographics: State or province of origin (standardized e.g. "CA" / "California") */
  stateOfOrigin: string;
  /** Operational Data: Work schedule (e.g., "Monday-Friday") */
  workSchedule: string;
  /** Operational Data: Shift timing (e.g., "Morning (08:00 - 16:00)") */
  shiftTiming: string;
  /** Operational Data: Total logged hours (numeric value or null if unavailable) */
  totalLoggedHours: number | null;
  /** Track whether specific fields had missing input so exact oracle responses can be generated */
  missingFields?: string[];
}

export interface IngestionReport {
  totalSubmitted: number;
  successfullyParsed: number;
  idCollisions: number;
  standardizedPhonesCount: number;
  standardizedStatesCount: number;
  missingDataNotes: number;
  errors: string[];
  timestamp: string;
}

export interface QueryFilter {
  search: string;
  stateOfOrigin: string;
  shiftTiming: string;
  workSchedule: string;
  minHours: string;
  maxHours: string;
}
