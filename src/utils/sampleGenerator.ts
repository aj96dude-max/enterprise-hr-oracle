import type { EmployeeRecord } from '../types';

const FIRST_NAMES = [
  'Alexander', 'Sophia', 'Marcus', 'Elena', 'David', 'Chloe', 'Liam', 'Olivia', 'Noah', 'Emma',
  'Ethan', 'Ava', 'Mason', 'Isabella', 'William', 'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia',
  'Lucas', 'Evelyn', 'Henry', 'Abigail', 'Theodore', 'Harper', 'Jack', 'Emily', 'Levi', 'Elizabeth',
  'Sebastian', 'Avery', 'Daniel', 'Sofia', 'Matthew', 'Ella', 'Samuel', 'Madison', 'Joseph', 'Scarlett',
  'Gabriel', 'Victoria', 'Anthony', 'Aria', 'John', 'Grace', 'Christopher', 'Oliver', 'Andrew', 'Hannah',
  'Joshua', 'Nora', 'Ryan', 'Riley', 'Nathan', 'Zoey', 'Christian', 'Penelope', 'Hunter', 'Layanan',
  'Julian', 'Clara', 'Adrian', 'Lily', 'Aaron', 'Eleanor', 'Charles', 'Samantha', 'Thomas', 'Natalie',
  'Caleb', 'Leah', 'Isaac', 'Hazel', 'Dominic', 'Violet', 'Cameron', 'Aurora', 'Connor', 'Savannah'
];

const LAST_NAMES = [
  'Vance', 'Chen', 'Sterling', 'Rodas', 'Park', 'Mendoza', 'Sinha', 'Miller', 'Davis', 'Wilson',
  'Anderson', 'Taylor', 'Thomas', 'Hernandez', 'Moore', 'Martin', 'Jackson', 'Thompson', 'White', 'Lopez',
  'Lee', 'Gonzalez', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Perez', 'Hall', 'Young',
  'Allen', 'Sanchez', 'Wright', 'King', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill',
  'Ramirez', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Torres', 'Parker',
  'Collins', 'Edwards', 'Stewart', 'Flores', 'Morris', 'Nguyen', 'Murphy', 'Rivera', 'Cook', 'Rogers',
  'Morgan', 'Peterson', 'Cooper', 'Reed', 'Bailey', 'Bell', 'Gomez', 'Kelly', 'Howard', 'Ward',
  'Cox', 'Diaz', 'Richardson', 'Wood', 'Watson', 'Brooks', 'Bennett', 'Gray', 'James', 'Reyes'
];

const CITIES_BY_STATE: Record<string, Array<{ city: string; zip: string; street: string }>> = {
  'CA': [
    { city: 'San Francisco', zip: '94105', street: '450 Mission St' },
    { city: 'San Jose', zip: '95113', street: '120 West Santa Clara St' },
    { city: 'Los Angeles', zip: '90017', street: '333 South Hope St' },
    { city: 'San Diego', zip: '92101', street: '501 West Broadway' }
  ],
  'NY': [
    { city: 'New York', zip: '10001', street: '350 Fifth Avenue' },
    { city: 'Brooklyn', zip: '11201', street: '1 Metrotech Center' },
    { city: 'Albany', zip: '12207', street: '677 Broadway' }
  ],
  'TX': [
    { city: 'Austin', zip: '78701', street: '600 Congress Ave' },
    { city: 'Dallas', zip: '75201', street: '2001 Ross Ave' },
    { city: 'Houston', zip: '77002', street: '1000 Louisiana St' }
  ],
  'IL': [
    { city: 'Chicago', zip: '60606', street: '233 South Wacker Dr' },
    { city: 'Evanston', zip: '60201', street: '1603 Orrington Ave' }
  ],
  'FL': [
    { city: 'Miami', zip: '33131', street: '200 South Biscayne Blvd' },
    { city: 'Tampa', zip: '33602', street: '100 North Tampa St' },
    { city: 'Orlando', zip: '32801', street: '200 South Orange Ave' }
  ],
  'WA': [
    { city: 'Seattle', zip: '98101', street: '1201 Third Ave' },
    { city: 'Bellevue', zip: '98004', street: '10885 NE 4th St' }
  ],
  'GA': [
    { city: 'Atlanta', zip: '30303', street: '191 Peachtree St NE' },
    { city: 'Savannah', zip: '31401', street: '100 Bull St' }
  ],
  'MA': [
    { city: 'Boston', zip: '02110', street: '100 Federal St' },
    { city: 'Cambridge', zip: '02142', street: '101 Main St' }
  ],
  'CO': [
    { city: 'Denver', zip: '80202', street: '1144 Fifteenth St' },
    { city: 'Boulder', zip: '80302', street: '1900 Pearl St' }
  ],
  'OH': [
    { city: 'Columbus', zip: '43215', street: '41 South High St' },
    { city: 'Cleveland', zip: '44114', street: '127 Public Square' }
  ],
  'VA': [
    { city: 'Arlington', zip: '22209', street: '1100 Wilson Blvd' },
    { city: 'Richmond', zip: '23219', street: '901 East Cary St' }
  ],
  'NC': [
    { city: 'Charlotte', zip: '28202', street: '100 North Tryon St' },
    { city: 'Raleigh', zip: '27601', street: '150 Fayetteville St' }
  ]
};

const SHIFTS = [
  'Morning (08:00 - 16:00)',
  'Evening (16:00 - 00:00)',
  'Night (00:00 - 08:00)',
  'Flex Core (09:00 - 17:00)'
];

const SCHEDULES = [
  'Monday-Friday',
  'Monday-Friday',
  'Monday-Friday',
  'Tuesday-Saturday',
  'Rotational 4x10 (Mon-Thu)',
  'Rotational 4x10 (Tue-Fri)',
  'Weekend & Core (Thu-Sun)'
];

export function generateSampleDataset(count = 225): EmployeeRecord[] {
  const records: EmployeeRecord[] = [];
  const states = Object.keys(CITIES_BY_STATE);

  for (let i = 1; i <= count; i++) {
    const id = `EMP-${1000 + i}`;
    const firstName = FIRST_NAMES[(i * 7) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 13) % LAST_NAMES.length];
    const fullName = `${firstName} ${lastName}`;
    
    const stateOfOrigin = states[(i * 3) % states.length];
    const cityList = CITIES_BY_STATE[stateOfOrigin];
    const location = cityList[i % cityList.length];
    const address = `${location.street} #Ste ${100 + (i % 50)}, ${location.city}, ${stateOfOrigin} ${location.zip}`;

    const areaCode = 200 + ((i * 17) % 700);
    const prefix = 200 + ((i * 23) % 700);
    const line = String(1000 + (i * 31) % 9000);
    const phone = `+1 (${areaCode}) ${prefix}-${line}`;

    const emailCorporate = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}@aegis-solutions.com`;
    const emailPersonal = `${firstName.toLowerCase()}_${lastName.toLowerCase()}_${i}@gmail.com`;

    const shiftTiming = SHIFTS[i % SHIFTS.length];
    const workSchedule = SCHEDULES[i % SCHEDULES.length];
    
    // Total hours logged (between 120 and 180 for standard period)
    let totalLoggedHours: number | null = 135 + ((i * 7) % 46);

    // Intentionally introduce 3 records with specific missing data to showcase exact Oracle behavior
    const missingFields: string[] = [];
    let finalCorporateEmail = emailCorporate;
    let finalPersonalEmail = emailPersonal;
    let finalPhones = [phone];

    if (i === 12) {
      totalLoggedHours = null;
      missingFields.push('Total Logged Hours');
    }
    if (i === 45) {
      finalPersonalEmail = 'Data not available for this record.';
      missingFields.push('Personal Email');
    }
    if (i === 89) {
      finalPhones = [];
      missingFields.push('Phone Number');
    }

    records.push({
      id,
      fullName,
      phones: finalPhones,
      emailCorporate: finalCorporateEmail,
      emailPersonal: finalPersonalEmail,
      address,
      stateOfOrigin,
      workSchedule,
      shiftTiming,
      totalLoggedHours,
      missingFields
    });
  }

  return records;
}
