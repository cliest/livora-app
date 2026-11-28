// Small coloured tag showing a booking's department (Urgent, Medical, Dental,
// Other) in the dashboard.
import { DEPARTMENT_LABELS } from '../../lib/services.js';

const STYLES = {
  urgent: 'bg-coral/[.16] text-coral-600',
  medical: 'bg-cyan/[.16] text-cyan-700',
  dental: 'bg-[#EDE7F6] text-[#5E35B1]',
  other: 'bg-sand-deep text-muted',
};

export default function DepartmentPill({ department }) {
  return (
    <span className={`inline-flex items-center px-2 py-[2px] text-[0.7rem] font-bold uppercase tracking-[0.05em] ${STYLES[department] || STYLES.other}`}>
      {DEPARTMENT_LABELS[department] ?? department}
    </span>
  );
}
