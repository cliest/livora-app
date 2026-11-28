import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api.js';
import { DEFAULT_OPENING_HOURS, hoursRows, hoursSummary, isOpen247, normaliseHours } from '../lib/hours.js';

// Today's real values, used as placeholderData so every page renders
// correct-looking contact details immediately instead of flashing empty
// state while the first fetch resolves. Deliberately NOT initialData:
// initialData is treated as already-fetched, so combined with staleTime it
// would suppress the real request — meaning a change made in the admin
// dashboard would never show up on a fresh page load. placeholderData has
// no such effect; the real fetch still fires on mount. Keep these in step
// with the live settings: they're also what shows if that fetch fails.
const DEFAULT_SETTINGS = {
  phoneDisplay: '+260 77 8037074',
  phoneDial: '+260778037074',
  email: 'info@livoradentalclinic.com',
  addressLine1: 'Plot 1140, Airport RD, Opposite Libala Grounds.',
  addressLine2: 'Livingstone, Zambia',
  facebookUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  openingHours: DEFAULT_OPENING_HOURS,
};

export function useSiteSettings() {
  const { data: fetched } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => (await api.getSettings()).settings,
    placeholderData: DEFAULT_SETTINGS,
  });
  // placeholderData only covers the pending state — if the fetch fails,
  // data is undefined, and every header/footer/call button would crash.
  const data = fetched ?? DEFAULT_SETTINGS;
  const openingHours = normaliseHours(data.openingHours);
  const open247 = isOpen247(openingHours);

  return {
    ...data,
    openingHours,
    hoursRows: hoursRows(openingHours),
    hoursSummary: hoursSummary(openingHours),
    // Open around the clock every day. `whenOpen` finishes sentences such as
    // "Call us …": "any time, day or night" or "during opening hours".
    open247,
    whenOpen: open247 ? 'any time, day or night' : 'during opening hours',
    telHref: `tel:${data.phoneDial.replace(/[^\d+]/g, '')}`,
    waHref: `https://wa.me/${data.phoneDial.replace(/[^\d]/g, '')}`,
  };
}
