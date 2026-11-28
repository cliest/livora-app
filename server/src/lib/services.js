// What a booking can be for: the key the website form sends (lowercase,
// hyphenated) → the ServiceType value stored in Postgres, and the label used
// in clinic emails and the Livora sync. Mirrors SERVICE_GROUPS in
// client/src/lib/formSchemas.js — keep the two lists in step.
export const SERVICE_MAP = {
  emergency: 'EMERGENCY',

  'general-consultation': 'GENERAL_CONSULTATION',
  'follow-up': 'FOLLOW_UP',
  'nursing-care': 'NURSING_CARE',
  'lab-test': 'LAB_TEST',
  'maternal-care': 'MATERNAL_CARE',
  'child-health': 'CHILD_HEALTH',
  'chronic-care': 'CHRONIC_CARE',
  'health-screening': 'HEALTH_SCREENING',
  'medical-exam': 'MEDICAL_EXAM',
  'medical-report': 'MEDICAL_REPORT',
  specialist: 'SPECIALIST',

  checkup: 'CHECKUP',
  filling: 'FILLING',
  'root-canal': 'ROOT_CANAL',
  'crown-bridge': 'CROWN_BRIDGE',
  extraction: 'EXTRACTION',
  implant: 'IMPLANT',
  braces: 'BRACES',
  whitening: 'WHITENING',
  children: 'CHILDREN',
  denture: 'DENTURE',

  other: 'OTHER',
};

export const SERVICE_LABEL = {
  EMERGENCY: 'Urgent: need to be seen today',

  GENERAL_CONSULTATION: 'General medical consultation',
  FOLLOW_UP: 'Medical review or follow-up',
  NURSING_CARE: 'Nursing care (wound dressing, injection, BP check)',
  LAB_TEST: 'Laboratory test',
  MATERNAL_CARE: 'Antenatal or postnatal visit',
  CHILD_HEALTH: 'Child wellness or paediatric visit',
  CHRONIC_CARE: 'Diabetes or blood pressure check',
  HEALTH_SCREENING: 'Health screening',
  MEDICAL_EXAM: 'Medical examination (employment, fitness to work)',
  MEDICAL_REPORT: 'Medical report',
  SPECIALIST: 'Visiting specialist consultation',

  CHECKUP: 'Dental check-up & cleaning',
  FILLING: 'Filling or tooth repair',
  ROOT_CANAL: 'Root canal treatment',
  CROWN_BRIDGE: 'Crown or bridge',
  EXTRACTION: 'Tooth extraction / wisdom tooth',
  IMPLANT: 'Dental implant',
  BRACES: 'Braces or clear aligners',
  WHITENING: 'Teeth whitening or veneers',
  CHILDREN: "Children's dentistry",
  DENTURE: 'Dentures',

  OTHER: 'Something else / not sure',
};

// Which department a ServiceType belongs to, for filtering and routing in
// the dashboard, clinic emails and the Livora sync.
export const DEPARTMENTS = ['urgent', 'medical', 'dental', 'other'];

const DEPARTMENT_SERVICES = {
  urgent: ['EMERGENCY'],
  medical: [
    'GENERAL_CONSULTATION',
    'FOLLOW_UP',
    'NURSING_CARE',
    'LAB_TEST',
    'MATERNAL_CARE',
    'CHILD_HEALTH',
    'CHRONIC_CARE',
    'HEALTH_SCREENING',
    'MEDICAL_EXAM',
    'MEDICAL_REPORT',
    'SPECIALIST',
  ],
  dental: ['CHECKUP', 'FILLING', 'ROOT_CANAL', 'CROWN_BRIDGE', 'EXTRACTION', 'IMPLANT', 'BRACES', 'WHITENING', 'CHILDREN', 'DENTURE'],
  other: ['OTHER'],
};

export const servicesInDepartment = (department) => DEPARTMENT_SERVICES[department] ?? [];

export function departmentOf(service) {
  return DEPARTMENTS.find((d) => DEPARTMENT_SERVICES[d].includes(service)) ?? 'other';
}
