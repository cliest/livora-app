import { useSiteSettings } from '../../hooks/useSiteSettings.js';

// The clinic's opening hours, from site settings (edited in the dashboard).
export default function HoursTable() {
  const { hoursRows } = useSiteSettings();
  const rows = [...hoursRows, { days: 'Public holidays', hours: 'Closed', closed: true }];

  return (
    <table className="w-full">
      <tbody>
        {rows.map((r) => (
          <tr key={r.days} className="border-b border-line last:border-0">
            <th className="py-[13px] text-left font-semibold text-ink">{r.days}</th>
            <td className={`py-[13px] text-right font-bold ${r.closed ? 'text-muted' : 'text-cyan-700'}`}>{r.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
