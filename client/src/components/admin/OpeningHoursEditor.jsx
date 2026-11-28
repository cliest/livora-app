import { DAY_NAMES, formatHour, isAllDay } from '../../lib/hours.js';

const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0];
const HOURS = Array.from({ length: 25 }, (_, h) => h); // 0..24 (24 = midnight close)
const ALL_DAY = { open: 0, close: 24 };
// Hours a day gets when it is reopened or "24 hours" is unticked.
const DAYTIME = { open: 8, close: 17 };

const selectClass =
  'font-sans text-[0.92rem] text-ink px-3 py-[9px] bg-sand border-[1.5px] border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-cyan disabled:opacity-40';
const tickClass = 'inline-flex items-center gap-2 text-[0.88rem] text-muted cursor-pointer';

// Edits the weekly opening hours (Sunday-first array of { open, close } or
// null). These drive the hours shown across the site and which booking
// slots are offered, so a closed day takes no online bookings. "24 hours"
// means 00:00–24:00; every day like that shows as "Open 24 hours, 7 days a
// week" and offers all 24 booking slots.
export default function OpeningHoursEditor({ value, onChange }) {
  const setDay = (day, next) => onChange(value.map((d, i) => (i === day ? next : d)));
  const everyDayAllDay = value.every(isAllDay);

  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1">
        <button
          type="button"
          className="btn btn--outline btn--sm"
          disabled={everyDayAllDay}
          onClick={() => onChange(value.map(() => ALL_DAY))}
        >
          {everyDayAllDay ? 'Open 24/7 every day' : 'Set every day to 24 hours'}
        </button>
      </div>
      {WEEK_FROM_MONDAY.map((day) => {
        const hours = value[day];
        const allDay = isAllDay(hours);
        const invalid = hours && hours.open >= hours.close;
        return (
          <div key={day} className="flex flex-wrap items-center gap-3">
            <span className="w-[100px] text-[0.92rem] font-semibold text-ink">{DAY_NAMES[day]}</span>
            <label className={tickClass}>
              <input
                type="checkbox"
                className="w-[18px] h-[18px] accent-cyan"
                checked={Boolean(hours)}
                onChange={(e) => setDay(day, e.target.checked ? ALL_DAY : null)}
              />
              Open
            </label>
            <label className={tickClass}>
              <input
                type="checkbox"
                className="w-[18px] h-[18px] accent-cyan"
                disabled={!hours}
                checked={allDay}
                onChange={(e) => setDay(day, e.target.checked ? ALL_DAY : DAYTIME)}
              />
              24 hours
            </label>
            {hours && !allDay && (
              <>
                <select
                  aria-label={`${DAY_NAMES[day]} opening time`}
                  className={selectClass}
                  value={hours.open}
                  onChange={(e) => setDay(day, { ...hours, open: Number(e.target.value) })}
                >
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
                  value={hours.close}
                  onChange={(e) => setDay(day, { ...hours, close: Number(e.target.value) })}
                >
                  {HOURS.slice(1).map((h) => (
                    <option key={h} value={h}>
                      {formatHour(h)}
                    </option>
                  ))}
                </select>
              </>
            )}
            {allDay && <span className="text-[0.85rem] font-semibold text-ink">00:00–24:00</span>}
            {!hours && <span className="text-[0.85rem] font-semibold text-muted">Closed</span>}
            {invalid && <span className="text-[0.82rem] font-semibold text-coral-600">Closing must be after opening</span>}
          </div>
        );
      })}
    </div>
  );
}
