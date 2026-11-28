// Structured data (schema.org JSON-LD) for search engines: lets Google show
// the clinic's hours, phone and address in results, and FAQ answers.
// prerender.mjs bakes these into each page's static HTML.
import { isOpen247 } from '../lib/hours.js';

// JSON inside <script> ends at the first "</script>", so "<" (and the two
// characters that break JavaScript strings) are written as \u escapes. That
// keeps text from the database (settings, FAQ answers) from breaking out.
const LINE_SEP = String.fromCharCode(0x2028);
const PARA_SEP = String.fromCharCode(0x2029);
const UNSAFE = new RegExp(`[<>&${LINE_SEP}${PARA_SEP}]`, 'g');
// "\u003c" etc., built without a backslash in the source.
const BACKSLASH = String.fromCharCode(92);
const escapeChar = (c) => `${BACKSLASH}u${c.charCodeAt(0).toString(16).padStart(4, "0")}`;
const safeJson = (data) => JSON.stringify(data).replace(UNSAFE, escapeChar);

export default function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(data) }} />;
}

// HTML answer → plain text for the FAQ markup.
const plainText = (html) =>
  String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

// FAQPage markup for an Accordion's { q, a } items.
export function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: plainText(item.q),
      acceptedAnswer: { '@type': 'Answer', text: plainText(item.a) },
    })),
  };
}

const SITE = 'https://livoradentalclinic.com';
const DAY_URLS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
  (d) => `https://schema.org/${d}`
);
const time = (h) => `${String(h % 24).padStart(2, '0')}:00`;
// Google's convention for "open all day" is 00:00 to 23:59.
const closingTime = (h) => (h === 24 ? '23:59' : time(h));

// The clinic itself, from the live site settings (useSiteSettings()).
export function clinicSchema(settings) {
  // Days with the same hours share one entry.
  const byHours = new Map();
  settings.openingHours.forEach((hours, day) => {
    if (!hours) return;
    const key = `${hours.open}-${hours.close}`;
    if (!byHours.has(key)) byHours.set(key, { opens: time(hours.open), closes: closingTime(hours.close), days: [] });
    byHours.get(key).days.push(DAY_URLS[day]);
  });

  const sameAs = [settings.facebookUrl, settings.instagramUrl, settings.tiktokUrl].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalClinic', 'Dentist'],
    '@id': `${SITE}/#clinic`,
    name: 'Livora Medical and Dental Care',
    alternateName: 'Livora',
    description: `A general medical and dental clinic in Livingstone, Zambia${isOpen247(settings.openingHours) ? ', open 24 hours a day, 7 days a week' : ''}: consultations, nursing care, laboratory tests, maternal and child health, a pharmacy and dentistry.`,
    url: `${SITE}/`,
    logo: `${SITE}/logo/livora-logo.svg`,
    image: `${SITE}/img/livora-reception-area.jpg`,
    telephone: settings.phoneDial,
    email: settings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.addressLine1,
      addressLocality: 'Livingstone',
      addressRegion: 'Southern Province',
      addressCountry: 'ZM',
    },
    areaServed: { '@type': 'City', name: 'Livingstone' },
    currenciesAccepted: 'ZMW',
    paymentAccepted: 'Cash, Card, Mobile money',
    openingHoursSpecification: [...byHours.values()].map((g) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: g.days,
      opens: g.opens,
      closes: g.closes,
    })),
    medicalSpecialty: ['PrimaryCare', 'Dentistry'],
    ...(sameAs.length ? { sameAs } : {}),
  };
}
