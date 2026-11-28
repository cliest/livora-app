import { Skeleton } from './Skeleton.jsx';

const STATUS_TEXT = { available: 'Available', taken: 'Booked', past: 'Passed' };

// Parts of the day, in the order they happen on the chosen date, so a 24-hour
// day of slots is easy to scan. "Early hours" are the start of that date
// (00:00–06:00), not the night after it. A day with slots in only one part
// (e.g. 08:00–12:00) shows them without headings.
const PARTS_OF_DAY = [
  { label: 'Early hours (after midnight)', from: 0, to: 6 },
  { label: 'Morning', from: 6, to: 12 },
  { label: 'Afternoon', from: 12, to: 18 },
  { label: 'Evening', from: 18, to: 24 },
];

function groupSlots(slots) {
  const groups = PARTS_OF_DAY.map((p) => ({ ...p, slots: slots.filter((s) => s.hour >= p.from && s.hour < p.to) })).filter(
    (g) => g.slots.length
  );
  return groups.length > 1 ? groups : [{ label: null, slots }];
}

// Radio group of the day's one-hour slots, greyed out when already booked
// or passed. `slots` (and `closed`, for a day the clinic is shut) come from
// GET /api/bookings/availability, which follows the opening hours set in the
// dashboard. Urgent requests (`allowTaken`) may pick a booked slot, because
// the clinic sees urgent cases whatever else is booked.
export default function SlotPicker({ name, register, error, date, slots, closed, loading, allowTaken }) {
  const isSelectable = (slot) => slot.status === 'available' || (allowTaken && slot.status === 'taken');
  const noneLeft = !closed && slots && !slots.some(isSelectable);

  return (
    <fieldset className="col-span-2 max-[640px]:col-span-1 min-w-0">
      <legend className="block text-[0.85rem] font-bold text-ink mb-[7px]">
        Preferred time <span className="text-coral-600">*</span>
      </legend>

      {!date && <p className="text-[0.9rem] text-muted">Choose a date first to see which times are still free.</p>}

      {date && loading && (
        <div role="status" aria-busy="true" className="grid grid-cols-3 max-[640px]:grid-cols-2 gap-[10px]">
          <span className="sr-only">Checking which times are free…</span>
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className="h-[62px]" />
          ))}
        </div>
      )}

      {date && slots && (
        <div className="flex flex-col gap-s2">
          {groupSlots(slots).map((group) => (
            <div key={group.label ?? 'all'}>
              {group.label && (
                <p className="text-[0.78rem] font-bold uppercase tracking-[0.06em] text-muted mb-[6px]">{group.label}</p>
              )}
              <div className="grid grid-cols-3 max-[640px]:grid-cols-2 gap-[10px]">
                {group.slots.map((slot) => {
                  const disabled = !isSelectable(slot);
                  return (
                    <label key={slot.hour} className={`relative ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                      <input type="radio" value={String(slot.hour)} disabled={disabled} className="peer sr-only" {...register(name)} />
                      <span
                        className={`block px-3 py-[10px] text-center border-[1.5px] transition-all peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-cyan ${
                          disabled
                            ? 'bg-sand border-transparent text-muted opacity-60'
                            : 'bg-sand border-transparent text-ink hover:border-cyan peer-checked:bg-cyan peer-checked:text-white peer-checked:border-cyan'
                        }`}
                      >
                        <span className={`block text-[0.92rem] font-semibold ${disabled ? 'line-through' : ''}`}>{slot.label}</span>
                        <span className="block text-[0.75rem] font-medium opacity-80">{STATUS_TEXT[slot.status]}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {date && closed && (
        <p className="text-[0.9rem] font-semibold text-ink">
          We are closed on this day. Please choose another date.
        </p>
      )}

      {date && noneLeft && (
        <p className="text-[0.88rem] font-semibold text-ink mt-[10px]">
          Every time on this day is booked. Please choose another date, or call us.
        </p>
      )}
      {error && <p className="text-[0.82rem] font-semibold text-coral-600 mt-[6px]">{error.message}</p>}
      {date && slots && !closed && (
        <p className="text-[0.8rem] text-muted mt-[10px]">
          {allowTaken
            ? 'Urgent requests can choose any time, even one already booked. If you need to be seen right now, call us. For anything life-threatening, go to the nearest hospital.'
            : 'Times are in Zambian time. Each slot is a one-hour window; we will call to confirm your exact time.'}
        </p>
      )}
    </fieldset>
  );
}
