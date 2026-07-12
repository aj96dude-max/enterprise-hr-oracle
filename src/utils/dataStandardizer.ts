import type { EmployeeRecord } from '../types';

const STATE_MAP: Record<string, string> = {
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR', 'california': 'CA',
  'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE', 'florida': 'FL', 'georgia': 'GA',
  'hawaii': 'HI', 'idaho': 'ID', 'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA',
  'kansas': 'KS', 'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
  'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS', 'missouri': 'MO',
  'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
  'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH',
  'oklahoma': 'OK', 'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT', 'vermont': 'VT',
  'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV', 'wisconsin': 'WI', 'wyoming': 'WY',
  'district of columbia': 'DC', 'ontario': 'ON', 'quebec': 'QC', 'british columbia': 'BC',
  'alberta': 'AB', 'manitoba': 'MB'
};

const STATE_NAMES: Record<string, string> = {
  'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas', 'CA': 'California',
  'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware', 'FL': 'Florida', 'GA': 'Georgia',
  'HI': 'Hawaii', 'ID': 'Idaho', 'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa',
  'KS': 'Kansas', 'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
  'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi', 'MO': 'Missouri',
  'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada', 'NH': 'New Hampshire', 'NJ': 'New Jersey',
  'NM': 'New Mexico', 'NY': 'New York', 'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio',
  'OK': 'Oklahoma', 'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
  'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah', 'VT': 'Vermont',
  'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia', 'WI': 'Wisconsin', 'WY': 'Wyoming',
  'DC': 'District of Columbia', 'ON': 'Ontario', 'QC': 'Quebec', 'BC': 'British Columbia', 'AB': 'Alberta'
};

/**
 * Standardizes state name or code to uppercase 2-letter abbreviation when possible,
 * or returns clean title-case state name if already clean.
 */
export function standardizeState(rawState: string): { standardized: string; changed: boolean } {
  if (!rawState || typeof rawState !== 'string') {
    return { standardized: '', changed: false };
  }
  const trimmed = rawState.trim();
  const lower = trimmed.toLowerCase();
  
  if (STATE_MAP[lower]) {
    const code = STATE_MAP[lower];
    return { standardized: code, changed: trimmed !== code };
  }
  
  // If already a 2-letter code
  if (trimmed.length === 2 && STATE_NAMES[trimmed.toUpperCase()]) {
    const code = trimmed.toUpperCase();
    return { standardized: code, changed: trimmed !== code };
  }

  return { standardized: trimmed, changed: false };
}

export function getStateFullName(codeOrName: string): string {
  const code = codeOrName.trim().toUpperCase();
  if (STATE_NAMES[code]) return STATE_NAMES[code];
  return codeOrName;
}

/**
 * Standardizes raw phone strings into clean consistent format: +1 (XXX) XXX-XXXX or XXX-XXX-XXXX
 */
export function standardizePhone(rawPhone: string): { standardized: string; changed: boolean } {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return { standardized: '', changed: false };
  }
  const trimmed = rawPhone.trim();
  const digitsOnly = trimmed.replace(/\D/g, '');
  
  if (digitsOnly.length === 10) {
    const formatted = `+1 (${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 10)}`;
    return { standardized: formatted, changed: trimmed !== formatted };
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('1')) {
    const formatted = `+1 (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7, 11)}`;
    return { standardized: formatted, changed: trimmed !== formatted };
  }
  
  return { standardized: trimmed, changed: false };
}

/**
 * Validates and parses a raw employee object (from JSON or CSV).
 * Enforces zero-hallucination tracking of missing attributes.
 */
export function validateAndParseRecord(raw: any, existingIds: Set<string>): {
  record: EmployeeRecord | null;
  error?: string;
  idCollision?: boolean;
  wasPhoneStandardized: boolean;
  wasStateStandardized: boolean;
  missingNotes: boolean;
} {
  if (!raw || typeof raw !== 'object') {
    return { record: null, error: 'Invalid record format (must be object)', wasPhoneStandardized: false, wasStateStandardized: false, missingNotes: false };
  }

  // Extract ID / Employee Number
  const rawId = raw.id ?? raw.employeeId ?? raw.employeeNumber ?? raw.ID ?? raw['Employee ID'] ?? raw['ID'] ?? raw['Employee Number'];
  if (rawId === null || rawId === undefined || String(rawId).trim() === '') {
    return { record: null, error: 'Missing mandatory unique identifier (ID / Employee Number)', wasPhoneStandardized: false, wasStateStandardized: false, missingNotes: false };
  }
  const id = String(rawId).trim();
  
  if (existingIds.has(id.toLowerCase())) {
    return { record: null, error: `Duplicate ID encountered: "${id}"`, idCollision: true, wasPhoneStandardized: false, wasStateStandardized: false, missingNotes: false };
  }

  // Extract Full Name
  const rawName = raw.fullName ?? raw.name ?? raw['Full Name'] ?? raw['Name'] ?? `${raw.firstName || ''} ${raw.lastName || ''}`.trim();
  const fullName = rawName ? String(rawName).trim() : 'Data not available for this record.';
  
  const missingFields: string[] = [];
  if (fullName === 'Data not available for this record.' || !fullName) {
    missingFields.push('Full Name');
  }

  // Extract Phone Number(s)
  let phones: string[] = [];
  let wasPhoneStandardized = false;
  const rawPhoneField = raw.phones ?? raw.phone ?? raw.phoneNumber ?? raw['Phone'] ?? raw['Phone Number'];
  if (Array.isArray(rawPhoneField)) {
    phones = rawPhoneField.map(p => {
      const { standardized, changed } = standardizePhone(String(p));
      if (changed) wasPhoneStandardized = true;
      return standardized;
    }).filter(p => p.length > 0);
  } else if (typeof rawPhoneField === 'string' && rawPhoneField.trim().length > 0) {
    // Check if comma or semicolon separated
    const split = rawPhoneField.split(/[,;]/).map(s => s.trim()).filter(s => s.length > 0);
    phones = split.map(p => {
      const { standardized, changed } = standardizePhone(p);
      if (changed) wasPhoneStandardized = true;
      return standardized;
    });
  }
  if (phones.length === 0) {
    missingFields.push('Phone Number');
  }

  // Extract Emails
  const emailCorporate = raw.emailCorporate ?? raw.corporateEmail ?? raw['Corporate Email'] ?? raw.workEmail ?? (typeof raw.email === 'string' && raw.email.includes('@aegis') ? raw.email : '') ?? '';
  const emailPersonal = raw.emailPersonal ?? raw.personalEmail ?? raw['Personal Email'] ?? (typeof raw.email === 'string' && !raw.email.includes('@aegis') ? raw.email : '') ?? '';
  if (!emailCorporate) missingFields.push('Corporate Email');
  if (!emailPersonal) missingFields.push('Personal Email');

  // Extract Address
  let address = '';
  if (typeof raw.address === 'string') {
    address = raw.address.trim();
  } else if (raw.address && typeof raw.address === 'object') {
    const { street, city, state, zip } = raw.address;
    address = [street, city, state, zip].filter(Boolean).join(', ');
  } else if (raw['Residential Address'] || raw['Address']) {
    address = String(raw['Residential Address'] || raw['Address']).trim();
  }
  if (!address) {
    missingFields.push('Residential Address');
  }

  // Extract Demographics (State of Origin)
  const rawState = raw.stateOfOrigin ?? raw.state ?? raw['State of Origin'] ?? raw['State'] ?? (raw.address && typeof raw.address === 'object' ? raw.address.state : '');
  const { standardized: stateOfOrigin, changed: wasStateStandardized } = standardizeState(String(rawState || ''));
  if (!stateOfOrigin) {
    missingFields.push('State of Origin');
  }

  // Extract Operational Data
  const workSchedule = raw.workSchedule ?? raw.schedule ?? raw['Work Schedule'] ?? raw['Schedule'] ?? '';
  if (!workSchedule) missingFields.push('Work Schedule');

  const shiftTiming = raw.shiftTiming ?? raw.shift ?? raw['Shift Timing'] ?? raw['Shift'] ?? '';
  if (!shiftTiming) missingFields.push('Shift Timing');

  let totalLoggedHours: number | null = null;
  const rawHours = raw.totalLoggedHours ?? raw.loggedHours ?? raw.hours ?? raw['Total Logged Hours'] ?? raw['Logged Hours'];
  if (rawHours !== null && rawHours !== undefined && rawHours !== '') {
    const parsed = Number(rawHours);
    if (!isNaN(parsed)) {
      totalLoggedHours = parsed;
    }
  }
  if (totalLoggedHours === null) {
    missingFields.push('Total Logged Hours');
  }

  const record: EmployeeRecord = {
    id,
    fullName: fullName || 'Data not available for this record.',
    phones,
    emailCorporate: emailCorporate || 'Data not available for this record.',
    emailPersonal: emailPersonal || 'Data not available for this record.',
    address: address || 'Data not available for this record.',
    stateOfOrigin: stateOfOrigin || 'Data not available for this record.',
    workSchedule: workSchedule || 'Data not available for this record.',
    shiftTiming: shiftTiming || 'Data not available for this record.',
    totalLoggedHours,
    missingFields
  };

  return {
    record,
    wasPhoneStandardized,
    wasStateStandardized,
    missingNotes: missingFields.length > 0
  };
}
