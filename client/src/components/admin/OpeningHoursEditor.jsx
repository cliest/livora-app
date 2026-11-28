import { DAY_NAMES, formatHour } from '../../lib/hours.js';

const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0];
const HOURS = Array.from({ length: 25 }, (_, h) => h); // 0..24 (24 = midnight close)
const DEFAULT_DAY = { open: 8, close: 17 };

const selectClass =
  'font-sans text-[0.92rem] text-ink px-3 py-[9px] bg-sand border-[1.5px] border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-cyan disabled:opacity-40';

// Edits the weekly opening hours (Sunday-first array of { open, close } or
// null). These drive the hours shown across the site and which booking
// slots are offered, so a closed day takes no online bookings.
export default function OpeningHoursEditor({ value, onChange }) {
  const setDay = (day, next) => onChange(value.map((d, i) => (i === day ? next : d)));

  return (
    <div className="flex flex-col gap-2">
      {WEEK_FROM_MONDAY.map((day) => {
        const hours = value[day];
        const invalid = hours && hours.open >= hours.close;
        return (
          <div key={day} className="flex flex-wrap items-center gap-3">
            <span className="w-[100px] text-[0.92rem] font-semibold text-ink">{DAY_NAMES[day]}</span>
            <label className="inline-flex items-center gap-2 text-[0.88rem] text-muted cursor-pointer">
              <input
                type="checkbox"
                className="w-[18px] h-[18px] accent-cyan"
                checked={Boolean(hours)}
                onChange={(e) => setDay(day, e.target.checked ? DEFAULT_DAY : null)}
              />
              Open
            </label>
            <select
              aria-label={`${DAY_NAMES[day]} opening time`}
              className={selectClass}
              disabled={!hours}
              value={hours ? hours.open : ''}
              onChange={(e) => setDay(day, { ...hours, open: Number(e.target.value) })}
            >
              {!hours && <option value="">--</option>}
              {HOURS.slice(0, 24).map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </select>
            <span className="text-muted text-[0.88rem]">to</span>
            <select
              aria-label={`${DAY_NAMES[day]} closing time`}
              className={selectClass}
              disabled={!hours}
              value={hours ? hours.close : ''}
              onChange={(e) => setDay(day, { ...hours, close: Number(e.target.value) })}
            >
              {!hours && <option value="">--</option>}
              {HOURS.slice(1).map((h) => (
                <option key={h} value={h}>
                  {h === 24 ? '24:00' : formatHour(h)}
                </option>
              ))}
            </select>
            {!hours && <span className="text-[0.85rem] font-semibold text-muted">Closed</span>}
            {invalid && <span className="text-[0.82rem] font-semibold text-coral-600">Closing must be after opening</span>}
          </div>
        );
      })}
    </div>
  );
}
