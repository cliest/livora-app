import { z } from 'zod';

// Mirrors server/src/lib/validation.js exactly — client-side validation is a
// UX convenience only, the server re-validates everything independently.
const phoneRegex = /^[+\d][\d\s()-]{8,20}$/;

export const bookingFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  email: z.string().trim().email('Please enter a valid email address').optional().or(z.literal('')),
  patientType: z.string().optional(),
  service: z.string().min(1, 'Please choose what you need'),
  preferredDate: z.string().min(1, 'Please choose a date'),
  slotHour: z.string({ invalid_type_error: 'Please choose a time' }).min(1, 'Please choose a time'),
  message: z.string().optional(),
  consentGiven: z.boolean().refine((v) => v === true, 'Please tick this box so we can contact you'),
});

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex).optional().or(z.literal('')),
  subject: z.string().min(1, 'Please choose a subject'),
  message: z.string().trim().min(5, 'Please write a short message'),
  consentGiven: z.boolean().refine((v) => v === true, 'Please tick this box so we can reply to you'),
});

// What a booking can be for, grouped for the form's dropdown. Keys must match
// SERVICE_MAP in server/src/lib/services.js.
export const SERVICE_GROUPS = [
  {
    key: 'urgent',
    label: 'Urgent',
    options: [['emergency', 'Urgent: I need to be seen today']],
  },
  {
    key: 'medical',
    label: 'General medical',
    options: [
      ['general-consultation', 'General medical consultation'],
      ['follow-up', 'Medical review or follow-up'],
      ['nursing-care', 'Nursing care (wound dressing, injection, BP check)'],
      ['lab-test', 'Laboratory test (malaria, glucose, urine, pregnancy, Hb)'],
      ['maternal-care', 'Antenatal or postnatal visit'],
      ['child-health', 'Child wellness or paediatric visit'],
      ['chronic-care', 'Diabetes or blood pressure check'],
      ['health-screening', 'Health screening'],
      ['medical-exam', 'Medical examination (employment, fitness to work)'],
      ['medical-report', 'Medical report'],
      ['specialist', 'Visiting specialist consultation'],
    ],
  },
  {
    key: 'dental',
    label: 'Dental',
    options: [
      ['checkup', 'Dental check-up & cleaning'],
      ['filling', 'Filling or tooth repair'],
      ['root-canal', 'Root canal treatment'],
      ['crown-bridge', 'Crown or bridge'],
      ['extraction', 'Tooth extraction / wisdom tooth'],
      ['implant', 'Dental implant'],
      ['braces', 'Braces or clear aligners'],
      ['whitening', 'Teeth whitening or veneers'],
      ['children', "Children's dentistry"],
      ['denture', 'Dentures'],
    ],
  },
  {
    key: 'other',
    label: 'Other',
    options: [['other', 'Something else / not sure']],
  },
];

export const SERVICE_OPTIONS = SERVICE_GROUPS.flatMap((g) => g.options);

export const SUBJECT_OPTIONS = [
  ['appointment', 'Booking an appointment'],
  ['treatment', 'A question about a service or treatment'],
  ['prices', 'Prices or payment'],
  ['results', 'Test results or a prescription'],
  ['records', 'Records or a previous visit'],
  ['feedback', 'Feedback or a complaint'],
  ['other', 'Something else'],
];

// ---- Admin dashboard forms -------------------------------------------

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Please enter your password'),
});

// Mirrors webUrl / imageUrl in server/src/lib/validation.js: links must be
// http(s), images must be ours (/uploads, /img) or https.
const urlOrEmpty = z
  .string()
  .trim()
  .regex(/^https?:\/\/[^\s"'<>]+$/i, 'Please enter a link starting with https://')
  .optional()
  .or(z.literal(''));
const imageUrlOrEmpty = z
  .string()
  .trim()
  .regex(/^(\/(uploads|img)\/[\w-]+\.(jpe?g|png|webp|svg)|https:\/\/[^\s"'<>]+)$/i, 'Please upload an image, or use an https:// image link')
  .optional()
  .or(z.literal(''));

export const siteSettingsSchema = z.object({
  phoneDisplay: z.string().trim().regex(phoneRegex, 'Use digits, spaces, + ( ) and - only'),
  phoneDial: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  email: z.string().trim().email('Please enter a valid email address'),
  addressLine1: z.string().trim().min(1, 'Please enter the first address line'),
  addressLine2: z.string().trim().min(1, 'Please enter the second address line'),
  facebookUrl: urlOrEmpty,
  instagramUrl: urlOrEmpty,
  tiktokUrl: urlOrEmpty,
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a name'),
  role: z.string().trim().min(1, 'Please enter a role'),
  bio: z.string().trim().min(1, 'Please enter a short bio'),
  credentials: z.string().trim().min(1, 'Please enter credentials'),
  photoUrl: imageUrlOrEmpty,
  published: z.boolean().optional(),
});

export const testimonialSchema = z.object({
  quote: z.string().trim().min(1, 'Please enter the quote'),
  name: z.string().trim().min(1, 'Please enter a name'),
  role: z.string().trim().min(1, 'Please enter what they came in for, e.g. "Malaria test & consultation"'),
  published: z.boolean().optional(),
});

export const PRICE_ICON_OPTIONS = [
  ['STETHOSCOPE', 'Stethoscope (consultations)'],
  ['LAB', 'Test tube (laboratory tests)'],
  ['HEART', 'Heart (screening & chronic care)'],
  ['PILL', 'Pill (pharmacy & medication)'],
  ['BOLT', 'Bolt (urgent care)'],
  ['SHIELD', 'Shield (dental check-ups & prevention)'],
  ['TOOTH', 'Tooth (dental repairs)'],
  ['SPARKLE', 'Sparkle (cosmetic dentistry)'],
  ['BRACES', 'Braces (orthodontics)'],
  ['CROWN', 'Crown (implants & dentures)'],
];

export const PRICE_DEPARTMENT_OPTIONS = [
  ['MEDICAL', 'Medical'],
  ['DENTAL', 'Dental'],
];

export const priceCategorySchema = z.object({
  title: z.string().trim().min(1, 'Please enter a title'),
  department: z.enum(['MEDICAL', 'DENTAL'], { errorMap: () => ({ message: 'Please choose medical or dental' }) }),
  icon: z.enum(PRICE_ICON_OPTIONS.map(([value]) => value)),
  note: z.string().trim().optional().or(z.literal('')),
});

export const priceItemSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a service or treatment name'),
  price: z.string().trim().min(1, 'Please enter a price, e.g. "from K350"'),
  isPopular: z.boolean().optional(),
  isEmergency: z.boolean().optional(),
});

export const accreditationSchema = z.object({
  title: z.string().trim().min(1, 'Please enter a title, e.g. "HPCZ Registered Facility"'),
  badgeUrl: imageUrlOrEmpty,
  published: z.boolean().optional(),
});

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a name'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(10, 'Password must be at least 10 characters').max(72, 'Password must be at most 72 characters'),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a name'),
  password: z.string().min(10, 'Password must be at least 10 characters').max(72, 'Password must be at most 72 characters').optional().or(z.literal('')),
});
