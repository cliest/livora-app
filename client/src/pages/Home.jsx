// Home page (/): hero, why patients choose Livora, services overview, urgent
// care band, about teaser, how the clinic looks after patients,
// testimonials, popular prices, FAQs and a final booking prompt.
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Seo from "../components/Seo.jsx";
import Section from "../components/ui/Section.jsx";
import SectionHead from "../components/ui/SectionHead.jsx";
import ImageCard from "../components/ui/ImageCard.jsx";
import Accordion from "../components/ui/Accordion.jsx";
import StarRating from "../components/ui/StarRating.jsx";
import PhoneIcon from "../components/layout/PhoneIcon.jsx";
import {
  IconClock,
  IconShield,
  IconLab,
  IconBolt,
  IconPriceTag,
  IconStethoscope,
  IconPill,
  IconTooth,
  IconXray,
} from "../components/ui/icons.jsx";
import { useSiteSettings } from "../hooks/useSiteSettings.js";
import {
  LoadingRegion,
  PriceRowsSkeleton,
  TestimonialSkeleton,
} from "../components/ui/Skeleton.jsx";
import { api } from "../lib/api.js";
import { escapeHtml } from "../lib/html.js";

// The hero's four quick facts. The first follows the opening hours in site
// settings, so it is never out of date when staff change them.
const proofFacts = (settings) => [
  settings.open247 ? ["24/7", "Open day and night"] : ["Open", settings.hoursSummary],
  ["Medical", "& dental, one clinic"],
  ["On site", "Lab tests & pharmacy"],
  ["4", "Ways to pay"],
];

const WHY = [
  {
    n: "01",
    title: "Being sent from place to place",
    body: "A consultation, a test, your prescription and your dentist, <strong>all under one roof</strong>. No being sent across town between appointments, and no starting your story over with someone new.",
  },
  {
    n: "02",
    title: "Not being told what is going on",
    body: "We explain what we find, what we recommend and why, in plain language, and we make time for your questions before you leave.",
  },
  {
    n: "03",
    title: "A bill you did not expect",
    body: "You are told the price before any treatment starts. If the plan changes, we stop and talk to you first. Pay by cash, card or mobile money, and payment plans are available for larger treatments.",
  },
];

const SERVICE_CARDS = [
  {
    icon: IconStethoscope,
    title: "Medical Care",
    body: "Consultations and follow-ups for everyday illness, and ongoing care for the whole family.",
    items: [
      "General medical consultations",
      "Antenatal, postnatal &amp; child health",
      "Diabetes &amp; blood pressure care",
      "Medicals &amp; health screening",
    ],
    linkText: "Medical services",
    linkHref: "/services#general-medical",
  },
  {
    icon: IconLab,
    title: "Tests, Nursing & Pharmacy",
    body: "The tests, clinical care and medicines that go with your consultation, done here.",
    items: [
      "Malaria, glucose, urine &amp; Hb tests",
      "Wound dressing &amp; minor injuries",
      "Injections &amp; blood pressure checks",
      "Prescription dispensing",
    ],
    linkText: "Tests & nursing",
    linkHref: "/services#laboratory",
  },
  {
    icon: IconTooth,
    title: "Dental Care",
    body: "Full dentistry, from a routine check-up to crowns, implants and braces.",
    items: [
      "Check-ups, cleaning &amp; fillings",
      "Root canals &amp; extractions",
      "Crowns, implants &amp; dentures",
      "Braces, whitening &amp; children's dentistry",
    ],
    linkText: "Dental services",
    linkHref: "/services#dental",
  },
];

const CARE_CARDS = [
  {
    icon: IconLab,
    title: "Tests on site",
    body: "Malaria, blood glucose, urine, pregnancy and haemoglobin tests are done here, so results can often be discussed in the same visit.",
  },
  {
    icon: IconPill,
    title: "Pharmacy on site",
    body: "Collect your prescription before you leave, with a clear explanation of what it is for and how to take it.",
  },
  {
    icon: IconXray,
    title: "Digital dental X-ray",
    body: "Lower radiation than film, and the image is on screen in seconds so we can show you exactly what we are looking at.",
  },
  {
    icon: IconShield,
    title: "Strict sterilisation",
    body: "Autoclaved instruments, sealed pouches and single-use items where required. Infection control is checked and logged.",
  },
];

const FAQS = [
  {
    q: "Do I need an appointment?",
    a: "Booking online or by phone means we can give you a time and keep your wait short. If you need to be seen the same day, call us and we will tell you the earliest time we can see you.",
  },
  {
    q: "How can I pay?",
    a: "We take cash, Visa and Mastercard, and Airtel Money or MTN Mobile Money. Larger treatments can be split into instalments agreed before we begin, and you are always told the price first.",
  },
  {
    q: "Do you still accept NHIMA?",
    a: "No. Livora no longer accepts NHIMA. You are still welcome as a patient: you can pay by cash, card or mobile money, and you are always told the price before any treatment starts.",
  },
  {
    q: "Do you still offer dental care?",
    a: "Yes. Dentistry has always been part of Livora, and it still is: check-ups, cleaning, fillings, root canals, crowns, implants, dentures, braces and children's dentistry.",
  },
  {
    q: "I get nervous about seeing a doctor or dentist. Can you help?",
    a: "This is more common than you think, and it is never something we rush. Tell us when you book and we will give you more time, explain every step before it happens, and stop whenever you need us to.",
  },
];

export default function Home() {
  const settings = useSiteSettings();
  const { data: testimonials = [], isLoading: testimonialsLoading } = useQuery({
    queryKey: ["testimonials"],
    queryFn: async () => (await api.getTestimonials()).items,
  });
  const { data: priceCategories = [], isLoading: pricesLoading } = useQuery({
    queryKey: ["prices"],
    queryFn: async () => (await api.getPrices()).categories,
  });
  // Built from the live settings, so it stays right when staff change the hours.
  const hoursFaq = {
    q: "What are your opening hours?",
    a: [
      ...settings.hoursRows.map((r) => `${escapeHtml(r.days)}: ${escapeHtml(r.hours)}`),
      settings.open247 ? "Public holidays: Open, as every day" : "Public holidays: Closed",
    ].join("<br>"),
  };
  // Each popular item carries its category's department, so the homepage can
  // say whether it is a medical or dental price.
  const popularPrices = priceCategories.flatMap((c) =>
    c.items
      .filter((i) => i.isPopular)
      .map((i) => ({ ...i, department: c.department === "MEDICAL" ? "Medical" : "Dental" })),
  );

  return (
    <>
      <Seo
        title="Livora Medical and Dental Care | Livingstone, Zambia"
        description="Medical and dental clinic in Livingstone, Zambia: doctor consultations, lab tests, nursing care, child health, a pharmacy and dentistry under one roof."
        path="/"
      />

      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden isolate bg-ink">
        <div
          className="absolute inset-0 bg-cover bg-[72%_center] animate-kenburns"
          style={{ backgroundImage: "url('/img/hero-care-team.jpg')" }}
          role="img"
          aria-label="A doctor and a nurse at Livora working together"
        />
        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              "linear-gradient(100deg, rgba(10,42,51,.96) 0%, rgba(10,42,51,.88) 38%, rgba(10,42,51,.45) 66%, rgba(10,42,51,.22) 100%)",
          }}
        />
        <div className="container relative z-[2]">
          <div className="max-w-[660px] pt-[148px] pb-[156px] max-[1024px]:pt-[104px] max-[1024px]:pb-[112px] max-[767px]:pt-[76px] max-[767px]:pb-[84px]">
            <h1 className="text-white mb-s3">
              Your doctor, nurse
              <br />
              and dentist, <span className="text-cyan">in one place.</span>
            </h1>
            <p className="text-haze-200 text-[1.2rem] max-w-[540px]">
              <strong className="text-white">Livora Medical and Dental Care</strong>{" "}
              is a medical and dental clinic in Livingstone
              {settings.open247 ? ", open 24 hours a day, every day" : ""}.
              Consultations, nursing care, laboratory tests, a pharmacy and full
              dentistry, all under one roof, for the whole family.
            </p>
            <div className="flex flex-wrap gap-s2 mt-s4">
              <Link to="/book" className="btn btn--primary btn--lg">
                Book an Appointment
              </Link>
              <a
                href={settings.telHref}
                className="btn btn--ghost-light btn--lg"
              >
                <PhoneIcon />
                Call Now
              </a>
            </div>
            <div className="flex flex-wrap gap-s4 mt-s5 pt-s4 border-t border-white/[.18]">
              {proofFacts(settings).map(([n, l]) => (
                <div key={l}>
                  <strong className="block text-[1.55rem] font-extrabold text-white leading-[1.2]">
                    {n}
                  </strong>
                  <span className="text-[0.84rem] text-haze-600">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ TRUST BAR ============ */}
      <section className="bg-ink-800 py-s4">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-s3">
            {[
              settings.open247
                ? [IconClock, "Open 24/7", "Every day, including holidays"]
                : [IconClock, "Opening hours", settings.hoursSummary],
              [IconShield, "Easy payment", "Cash, card & mobile money"],
              [IconLab, "Tests on site", "Malaria, glucose, Hb & more"],
              [IconBolt, "Prices up front", "Told before we begin"],
            ].map(([Icon, t, s]) => (
              <div key={t} className="flex items-center gap-[14px]">
                <Icon className="w-[26px] h-[26px] text-cyan flex-none" />
                <div>
                  <strong className="block text-white text-[0.98rem] font-bold leading-[1.3]">
                    {t}
                  </strong>
                  <span className="text-[0.82rem] text-haze-700">{s}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WHY LIVORA ============ */}
      <Section>
        <SectionHead
          eyebrow="Why patients choose Livora"
          title="Three things every other clinic<br>asks you to <span class='underline-brush'>put up with.</span>"
          lead="We built Livora by looking at what frustrates people about going to the clinic in Zambia, and removing it."
        />
        <div className="grid md:grid-cols-3 gap-s4">
          {WHY.map((w) => (
            <div key={w.n} className="relative pt-s5">
              <span className="absolute -top-1.5 left-0 text-[4.2rem] font-black leading-none text-cyan/[.14] tracking-[-0.04em]">
                {w.n}
              </span>
              <h3 className="relative">{w.title}</h3>
              <p
                className="text-muted"
                dangerouslySetInnerHTML={{ __html: w.body }}
              />
            </div>
          ))}
        </div>
      </Section>

      {/* ============ SERVICES (3 cards) ============ */}
      <Section bg="sand">
        <SectionHead
          eyebrow="What we do"
          title="Medical and dental care,<br>all in one place"
          lead="From a consultation and a malaria test to a dental check-up, with the same team and the same records."
        />
        <div className="grid md:grid-cols-3 gap-s3">
          {SERVICE_CARDS.map((c) => (
            <ImageCard key={c.title} {...c} />
          ))}
        </div>
        <div className="text-center mt-s5">
          <Link to="/services" className="btn btn--ink btn--lg">
            See all our services
          </Link>
        </div>
      </Section>

      {/* ============ EMERGENCY BAND ============ */}
      <Section size="xs">
        <div
          className="rounded-[28px] p-s6 max-[767px]:p-s4"
          style={{
            background: "linear-gradient(115deg, #E9897E 0%, #D96A5D 100%)",
          }}
        >
          <div className="flex flex-wrap items-center gap-s4">
            <div className="flex-1 min-w-[280px]">
              <span className="eyebrow text-white">Urgent care</span>
              <h2 className="text-white mb-s3">
                Unwell or hurt?
                <br />
                We can often see you today.
              </h2>
              <p className="text-white/[.93] text-[1.16rem] leading-[1.75]">
                A fever that may be malaria, a wound that needs dressing, a
                minor injury or a painful tooth. Call us {settings.whenOpen}.
                For anything life-threatening, go straight to the nearest
                hospital.
              </p>
            </div>
            <div className="flex-1 min-w-[260px]">
              <div className="flex flex-wrap gap-s2">
                <a href={settings.telHref} className="btn btn--white btn--lg">
                  <PhoneIcon />
                  Call {settings.phoneDisplay}
                </a>
                <Link to="/emergency" className="btn btn--ghost-light btn--lg">
                  About urgent care
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ============ ABOUT TEASER ============ */}
      <Section>
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-1 min-w-[320px]">
            <div className="relative">
              <div className="absolute -inset-x-[22px] -bottom-[22px] w-[58%] h-[58%] rounded-[28px] bg-sand-deep -z-10 max-[1024px]:hidden" />
              <img
                src="/img/hero-confident-smile.jpg"
                alt="A smiling patient at Livora"
                className="rounded-[28px] w-full"
              />
              <div className="absolute right-0 -bottom-[22px] max-[1024px]:static max-[1024px]:mt-s3 bg-white rounded-[18px] shadow-lg px-s4 py-s3 max-w-[220px]">
                <strong className="block text-[2rem] font-extrabold text-cyan leading-[1.1]">
                  One team
                </strong>
                <span className="text-[0.85rem] font-semibold text-muted">
                  Medical and dental care, one set of records
                </span>
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">About Livora</span>
            <h2>
              A clinic that treats you like a person, not an appointment slot
            </h2>
            <p className="lead text-muted">
              Livora began as a dental clinic and grew into a clinic for your
              whole family's health. What has not changed is how we work: we
              explain everything, we take our time with you, and you know the
              price before we start.
            </p>
            <ul className="checklist">
              <li>
                Medical consultations, nursing, tests and a pharmacy on site
              </li>
              <li>Full dentistry, with digital dental X-ray</li>
              <li>
                Strict sterilisation and single-use instruments where required
              </li>
              <li>Unhurried appointments — we build in time for questions</li>
              <li>Special care for nervous patients and first-time visitors</li>
            </ul>
            <div className="flex flex-wrap gap-s2 mt-s4">
              <Link to="/about" className="btn btn--primary">
                More about us
              </Link>
              <Link to="/about#team" className="btn btn--outline">
                Meet the team
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* ============ TECHNOLOGY ============ */}
      <Section bg="ink">
        <SectionHead
          eyebrow="How we look after you"
          title="Less waiting around,<br>more care in one visit"
          lead="What we have in place so you can be examined, tested, treated and given your medicine without being sent elsewhere."
          light
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
          {CARE_CARDS.map((c) => (
            <ImageCard key={c.title} {...c} dark />
          ))}
        </div>
      </Section>

      {/* ============ TESTIMONIALS (hidden when there are none) ============ */}
      {(testimonialsLoading || testimonials.length > 0) && (
      <Section bg="sand">
        <SectionHead
          eyebrow="Patient stories"
          title="What people say after<br>their first visit"
        />
        {testimonialsLoading && (
          <LoadingRegion
            label="Loading patient stories"
            className="grid md:grid-cols-3 gap-s3"
          >
            {[0, 1, 2].map((i) => (
              <TestimonialSkeleton key={i} />
            ))}
          </LoadingRegion>
        )}
        <div className="grid md:grid-cols-3 gap-s3">
          {testimonials.map((t) => (
            <article
              key={t.id}
              className="relative flex flex-col bg-white border border-line rounded-[18px] p-s4"
            >
              <span className="absolute top-3 right-[26px] text-[5rem] leading-none font-extrabold text-cyan/[.12] select-none">
                &ldquo;
              </span>
              <StarRating />
              <blockquote className="mb-s3 text-[1rem] leading-[1.75] text-ink">
                {t.quote}
              </blockquote>
              <div className="flex items-center gap-[13px] mt-auto">
                <span className="flex items-center justify-center w-[46px] h-[46px] rounded-none bg-sand-deep text-cyan-700 font-extrabold text-base flex-none">
                  {t.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
                <div>
                  <strong className="block text-[0.95rem] font-bold">
                    {t.name}
                  </strong>
                  <span className="text-[0.84rem] text-muted">{t.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="text-center text-[0.82rem] text-muted mt-s4">
          Sample reviews shown while we collect real patient testimonials.
        </p>
      </Section>
      )}

      {/* ============ PRICING TEASER ============ */}
      <Section>
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">Straightforward pricing</span>
            <h2>
              You will know the cost
              <br />
              before we start
            </h2>
            <p className="lead text-muted">
              No estimates that quietly double. You are told the price in Kwacha
              before you agree to anything. We accept cash, card and mobile
              money, and larger treatments can be split into instalments.
            </p>
            <div className="flex flex-wrap gap-s2 mt-s4">
              <Link to="/pricing" className="btn btn--primary">
                See the full price list
              </Link>
              <Link to="/book" className="btn btn--outline">
                Book a consultation
              </Link>
            </div>
          </div>
          <div className="flex-1 min-w-[320px]">
            <div className="bg-white border border-line rounded-[18px] p-s4">
              <h3 className="flex items-center gap-3 mb-s3">
                <IconPriceTag className="w-[22px] h-[22px] text-cyan flex-none" />
                Popular services
              </h3>
              {pricesLoading && (
                <LoadingRegion label="Loading prices">
                  <PriceRowsSkeleton />
                </LoadingRegion>
              )}
              {!pricesLoading && popularPrices.length === 0 && (
                <p className="text-[0.97rem] text-ink py-[13px] m-0">
                  Our price list is being updated.{" "}
                  <Link to="/pricing" className="font-semibold text-cyan-700 underline">
                    See what is listed so far
                  </Link>
                  , or ask us for a price before you come in.
                </p>
              )}
              {popularPrices.map((item) => (
                <div
                  key={item.id}
                  className="flex items-baseline gap-3 py-[13px] border-b border-dashed border-line last:border-0"
                >
                  <span className="text-[0.97rem] font-semibold text-ink">
                    {item.name}
                    <span className="ml-2 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-muted align-middle">
                      {item.department}
                    </span>
                  </span>
                  <span className="flex-1 border-b border-dotted border-line-deep -translate-y-1" />
                  <span className="text-[0.97rem] font-extrabold text-cyan-700 whitespace-nowrap flex-none">
                    {item.price}
                  </span>
                </div>
              ))}
              <p className="text-[0.85rem] text-muted mt-s3">
                Prices shown in Zambian Kwacha. Your exact price depends on your
                examination, and we confirm it before treatment begins.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ============ FAQ ============ */}
      <Section bg="sand">
        <div className="flex flex-wrap gap-s5">
          <div className="flex-1 min-w-[280px]">
            <span className="eyebrow">Common questions</span>
            <h2>Before you book</h2>
            <p className="lead mt-s3 text-muted">
              Anything else on your mind? Call us on{" "}
              <a href={settings.telHref} className="underline">
                {settings.phoneDisplay}
              </a>{" "}
              {settings.open247 ? "any time, day or night" : `during opening hours (${settings.hoursSummary})`}.
            </p>
            <Link to="/contact" className="btn btn--primary mt-s4">
              Ask us a question
            </Link>
          </div>
          <div className="flex-[1.6] min-w-[320px]">
            <Accordion items={[hoursFaq, ...FAQS]} />
          </div>
        </div>
      </Section>

      {/* ============ FINAL CTA ============ */}
      <Section bg="ink">
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-[1.4] min-w-[280px]">
            <span className="eyebrow eyebrow--light">Ready when you are</span>
            <h2 className="text-white mt-s2">
              Book your appointment
              <br />
              at Livora today
            </h2>
            <p className="lead mt-s3 text-haze-500">
              Tell us what you need and when suits you.{" "}
              {settings.open247 ? "We" : "During opening hours we"} usually call
              back to confirm within the hour, and straight away if it is urgent.
            </p>
          </div>
          <div className="flex-1 min-w-[260px]">
            <div className="flex flex-wrap gap-s2">
              <Link to="/book" className="btn btn--primary btn--lg">
                Book Appointment
              </Link>
              <a
                href={settings.waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost-light btn--lg"
              >
                Message on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
