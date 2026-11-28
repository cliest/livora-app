import { SERVICE_GROUPS } from './formSchemas.js';

// Readable names and departments for the ServiceType values the API returns
// (e.g. "LAB_TEST"). The form keys are the same words, lowercase and
// hyphenated ("lab-test"), so both come from SERVICE_GROUPS.
const toEnum = (key) => key.toUpperCase().replace(/-/g, '_');

const BY_ENUM = Object.fromEntries(
  SERVICE_GROUPS.flatMap((g) => g.options.map(([key, label]) => [toEnum(key), { key, label, department: g.key }]))
);

export const DEPARTMENT_LABELS = { urgent: 'Urgent', medical: 'Medical', dental: 'Dental', other: 'Other' };

export const serviceLabel = (value) => BY_ENUM[value]?.label ?? value ?? '—';
export const serviceDepartment = (value) => BY_ENUM[value]?.department ?? 'other';

// For links like /book?service=lab-test: only keys the form knows.
export const isServiceKey = (key) => SERVICE_GROUPS.some((g) => g.options.some(([k]) => k === key));
