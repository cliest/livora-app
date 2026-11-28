// About page (/about): the clinic's story, what it promises patients, the team
// and accreditations (both from the dashboard), facilities and a photo gallery.
import { useQuery } from '@tanstack/react-query';
import Seo from '../components/Seo.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import ImageCard from '../components/ui/ImageCard.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { LoadingRegion, TeamMemberSkeleton, BadgeSkeleton } from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { IconStethoscope, IconPriceTag, IconXray, IconClock, IconUsers } from '../components/ui/icons.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const initials = (name) =>
  name
    .replace(/^(Dr|Mr|Mrs|Ms|Sr|Nurse)\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

const PROMISES = [
  { icon: IconStethoscope, title: 'We will keep your care together', body: 'Consultations, nursing, tests, a pharmacy and dentistry under one roof, with one set of records, so you are not sent from place to place.' },
  { icon: IconPriceTag, title: 'We will tell you the price first', body: 'You know what treatment costs before it starts. If anything changes, we pause and talk to you before continuing.' },
  { icon: IconXray, title: 'We will explain what we find', body: 'Test results, X-rays and what they mean, explained in plain language before you decide anything.' },
  { icon: IconClock, title: 'We will not rush you', body: 'Appointments have room for your questions. Tell us if you are nervous and we will take more time and go at your pace.' },
];

const TECH_IMAGES = [
  ['/img/digital-dental-xray.jpg', 'Dentist reviewing digital dental X-ray images'],
  ['/img/livora-surgery-room.jpg', 'Modern dental surgery room with chair and equipment'],
  ['/img/dental-cleaning-treatment.jpg', 'Professional dental cleaning treatment in progress'],
  ['/img/livora-dental-suite.jpg', 'A bright, fully equipped dental suite'],
];

const GALLERY = [
  ['/img/livora-reception-area.jpg', 'A treatment room at Livora'],
  ['/img/livora-consultation-room.jpg', 'A dental consultation room at Livora'],
  ['/img/livora-treatment-room.jpg', 'Treatment room and dental chair at Livora'],
  ['/img/dentist-at-work.jpg', 'A Livora dentist treating a patient'],
  ['/img/dental-patient-consultation.jpg', 'A dentist talking a patient through their treatment'],
  ['/img/livora-dental-suite.jpg', 'Dental suite with equipment at Livora'],
];

export default function About() {
  const { data: team = [], isLoading: teamLoading } = useQuery({
    queryKey: ['team'],
    queryFn: async () => (await api.getTeam()).items,
  });
  const { data: accreditations = [], isLoading: accreditationsLoading } = useQuery({
    queryKey: ['accreditations'],
    queryFn: async () => (await api.getAccreditations()).items,
  });

  return (
    <>
      <Seo
        title="About Livora | Medical & Dental Clinic, Livingstone"
        description="Meet the team behind Livora in Livingstone: medical and dental care under one roof, clear prices, and appointments with time for your questions."
        path="/about"
      />

      <PageHero
        image="/img/livora-reception-area.jpg"
        crumb="About"
        title="Care without the runaround"
        lead="Livora Medical and Dental Care is built around a simple belief: good care should be explained in language you understand, priced before it starts, and available under one roof."
      />

      {/* Our story */}
      <Section>
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-1 min-w-[320px]">
            <img src="/img/livora-treatment-room.jpg" alt="A treatment room at Livora in Livingstone" className="rounded-[28px] w-full" />
          </div>
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">Our story</span>
            <h2>From a dental clinic to a clinic for the whole family</h2>
            <p className="lead text-muted">
              Livora began as a dental clinic in Livingstone. Today it is a general clinic too, with dentistry still
              at its heart.
            </p>
            <p>
              Alongside everything from a routine scale-and-polish to implants, we now offer medical consultations,
              nursing care, laboratory tests, antenatal and child health, care for long-term conditions such as
              diabetes and high blood pressure, a pharmacy and visiting specialists. It all happens in the same
              building, with the same records in front of the people looking after you.
            </p>
            <p>
              Just as importantly, we made a rule about money. Nobody at Livora begins a treatment you have not
              been quoted for. If the plan changes halfway through, we stop, explain, and let you decide.
            </p>
          </div>
        </div>
      </Section>

      {/* What we promise */}
      <Section bg="sand">
        <SectionHead eyebrow="What we promise" title="Four things you can hold us to" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
          {PROMISES.map((p) => (
            <ImageCard key={p.title} {...p} />
          ))}
        </div>
      </Section>

      {/* Team */}
      <Section id="team">
        <SectionHead
          eyebrow="Our team"
          title="The people who will<br>be looking after you"
          lead="Registered, experienced and genuinely good with anxious patients, because many of the people who walk through our door feel exactly that."
        />
        {teamLoading && (
          <LoadingRegion label="Loading our team" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
            {[0, 1, 2, 3].map((i) => (
              <TeamMemberSkeleton key={i} />
            ))}
          </LoadingRegion>
        )}
        {!teamLoading && team.length === 0 && (
          <EmptyState
            icon={IconUsers}
            title="Team profiles are on their way"
            body="Our doctors, nurses and dentists will be introduced here soon."
            className="max-w-[640px] mx-auto"
          />
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
          {team.map((t) => (
            <article key={t.id}>
              <div className="rounded-[18px] overflow-hidden aspect-[4/5] bg-sand-deep mb-s3 flex items-center justify-center">
                {t.photoUrl ? (
                  <img src={t.photoUrl} alt={`Portrait of ${t.name}`} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <span className="text-[3rem] font-extrabold text-cyan-700/70 tracking-[0.04em]" aria-hidden="true">
                    {initials(t.name)}
                  </span>
                )}
              </div>
              <p className="text-[0.8rem] font-bold uppercase tracking-[0.1em] text-cyan-700 mb-1.5">{t.role}</p>
              <h3 className="text-[1.22rem] mb-2">{t.name}</h3>
              <p className="text-[0.93rem] text-muted">{t.bio}</p>
              <p className="text-[0.82rem] font-semibold text-ink pt-2.5 mt-2.5 border-t border-line">{t.credentials}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* Technology */}
      <Section bg="ink" id="technology">
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow eyebrow--light">Technology &amp; facilities</span>
            <h2 className="text-white">What lets us do more in one visit</h2>
            <p className="lead text-haze-500">
              We would rather spend money on what saves you a second trip than on the waiting-room furniture.
            </p>
            <ul className="checklist">
              <li>Tests on site for malaria, blood glucose, urine, pregnancy and haemoglobin</li>
              <li>A pharmacy, so you leave with your prescription</li>
              <li>Digital dental X-ray, with lower radiation and instant images</li>
              <li>Intraoral camera, so you can see your own teeth on screen</li>
              <li>Autoclave sterilisation with logged cycles</li>
              <li>Backup power, so a load-shedding hour never stops a procedure</li>
            </ul>
          </div>
          <div className="flex-1 min-w-[320px]">
            <div className="grid grid-cols-2 gap-s2">
              {TECH_IMAGES.map(([img, alt]) => (
                <div key={img} className="rounded-[18px] overflow-hidden aspect-[4/3] bg-sand">
                  <img src={img} alt={alt} className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Accreditation */}
      <Section bg="sand" id="accreditation">
        <SectionHead
          eyebrow="Registration & accreditation"
          title="Registered, inspected, accountable"
          lead="Our clinicians and our premises are registered with the relevant Zambian authorities. Certificates are displayed at reception and available on request."
        />
        {accreditationsLoading ? (
          <LoadingRegion label="Loading accreditations" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
            {[0, 1, 2, 3].map((i) => (
              <BadgeSkeleton key={i} />
            ))}
          </LoadingRegion>
        ) : accreditations.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
            {accreditations.map((a) => (
              <div key={a.id} className="flex flex-col items-center justify-center gap-2 min-h-[132px] p-s3 border border-line rounded-xl bg-white text-center">
                {a.badgeUrl ? (
                  <img src={a.badgeUrl} alt={a.title} className="h-12 w-auto object-contain" />
                ) : (
                  <span className="w-12 h-12 rounded-none bg-sand-deep" />
                )}
                <strong className="text-[0.92rem] font-bold text-ink">{a.title}</strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted">Accreditation details are being added — check back soon.</p>
        )}
      </Section>

      {/* Gallery */}
      <Section>
        <SectionHead eyebrow="Inside Livora" title="Have a look around" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-s3">
          {GALLERY.map(([img, alt]) => (
            <div key={img} className="rounded-[18px] overflow-hidden aspect-[4/3] bg-sand group">
              <img src={img} alt={alt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" loading="lazy" />
            </div>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
