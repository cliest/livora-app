// Services page (/services): every medical and dental service, in sections
// with a sticky in-page menu, each with a button that books that service.
import Seo from '../components/Seo.jsx';
import { useSiteSettings } from '../hooks/useSiteSettings.js';
import PageHero from '../components/ui/PageHero.jsx';
import ServiceRow from '../components/ui/ServiceRow.jsx';
import EmergencyBand from '../components/ui/EmergencyBand.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import SectionNav from '../components/ui/SectionNav.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import {
  IconStethoscope,
  IconFirstAid,
  IconLab,
  IconKid,
  IconHeart,
  IconShield,
  IconPill,
  IconUsers,
  IconDocument,
  IconTooth,
  IconCrown,
} from '../components/ui/icons.jsx';

const NAV_GROUPS = [
  {
    label: 'Medical',
    links: [
      ['general-medical', 'Consultations'],
      ['nursing', 'Nursing'],
      ['laboratory', 'Lab tests'],
      ['maternal-child', 'Mother & child'],
      ['chronic-care', 'Chronic care'],
      ['preventive', 'Medicals'],
      ['pharmacy', 'Pharmacy'],
      ['specialists', 'Specialists'],
      ['reports-corporate', 'Reports'],
    ],
  },
  {
    label: 'Dental',
    links: [
      ['dental', 'Check-ups'],
      ['dental-advanced', 'Crowns & braces'],
    ],
  },
];

// Which booking-form service each section's "Book" button pre-selects.
const BOOK_SERVICE = {
  'general-medical': 'general-consultation',
  nursing: 'nursing-care',
  laboratory: 'lab-test',
  'maternal-child': 'maternal-care',
  'chronic-care': 'chronic-care',
  preventive: 'health-screening',
  pharmacy: 'follow-up',
  specialists: 'specialist',
  'reports-corporate': 'medical-report',
  dental: 'checkup',
};

const FIRST_DENTAL = 'dental';

// The medical sections follow the clinic's own service list. Every section
// uses an icon panel rather than a photo, for a consistent look.
const SERVICES = [
  {
    id: 'general-medical',
    eyebrow: 'General medical practice',
    title: 'Consultations for everyday health',
    lead: 'For illnesses and health worries that need a proper look: an examination, a diagnosis and a treatment plan explained in plain language before you leave.',
    items: [
      '<strong>General medical consultations</strong> and examinations',
      '<strong>Diagnosis and treatment</strong> of common illnesses',
      '<strong>Management of minor ailments</strong>',
      '<strong>Medical reviews</strong> and follow-up consultations',
    ],
    icon: IconStethoscope,
  },
  {
    id: 'nursing',
    eyebrow: 'Nursing & clinical services',
    title: 'Hands-on care from our nursing team',
    lead: 'The everyday clinical care that is better done properly: cleaned and dressed wounds, checked blood pressure, and prescribed injections given safely.',
    items: [
      '<strong>Wound dressing</strong> and wound care',
      '<strong>First aid</strong> and minor injury management',
      '<strong>Blood pressure</strong> monitoring',
      '<strong>Prescribed injections and medications</strong> given by our nurses',
      '<strong>Vital signs</strong> monitoring',
    ],
    icon: IconFirstAid,
    reverse: true,
    sand: true,
  },
  {
    id: 'laboratory',
    eyebrow: 'Laboratory & diagnostic services',
    title: 'Common tests, done here',
    lead: 'Many everyday tests are done on site, so your results can often be discussed in the same visit. Where a more advanced test is needed, we take the sample here and arrange the rest.',
    items: [
      '<strong>Malaria</strong> testing',
      '<strong>Blood glucose</strong> testing',
      '<strong>Urinalysis</strong>',
      '<strong>Pregnancy</strong> testing',
      '<strong>Haemoglobin</strong> testing',
      '<strong>Specimen collection</strong> for advanced laboratory investigations',
    ],
    icon: IconLab,
  },
  {
    id: 'maternal-child',
    eyebrow: 'Maternal & child healthcare',
    title: 'Care for mothers, babies and children',
    lead: 'Support through pregnancy and after birth, and regular checks that keep track of how your child is growing and developing.',
    items: [
      '<strong>Antenatal and postnatal</strong> consultations',
      '<strong>Child wellness</strong> assessments',
      '<strong>Growth monitoring</strong>',
      '<strong>General paediatric</strong> consultations',
    ],
    icon: IconKid,
    reverse: true,
    sand: true,
  },
  {
    id: 'chronic-care',
    eyebrow: 'Chronic disease screening & management',
    title: 'Keeping long-term conditions under control',
    lead: 'Diabetes and high blood pressure often have no symptoms until they cause harm. Regular screening finds them early, and regular monitoring keeps them in check.',
    items: [
      '<strong>Diabetes</strong> screening and monitoring',
      '<strong>Hypertension</strong> (high blood pressure) screening and monitoring',
      '<strong>Weight and BMI</strong> assessments',
      '<strong>General health assessments</strong> and follow-ups',
    ],
    icon: IconHeart,
  },
  {
    id: 'preventive',
    eyebrow: 'Preventive & occupational healthcare',
    title: 'Medicals, screening and staying well',
    lead: 'Medical examinations for work and everyday life, and the screening and advice that help you stay healthy rather than wait to become unwell.',
    items: [
      '<strong>General medical examinations</strong>',
      '<strong>Employee medical assessments</strong>',
      '<strong>Fitness-to-work assessments</strong>, where authorised',
      '<strong>Preventive health screening</strong>',
      '<strong>Health education</strong> and counselling',
    ],
    icon: IconShield,
    reverse: true,
    sand: true,
  },
  {
    id: 'pharmacy',
    eyebrow: 'Pharmacy & medication services',
    title: 'Your medicine, and how to take it',
    lead: 'Collect your prescription before you leave, with a clear explanation of what it is for and how to take it.',
    items: [
      '<strong>Prescription dispensing</strong>',
      '<strong>Medication counselling</strong>',
      '<strong>Prescription processing and medication reviews</strong>, where authorised',
    ],
    icon: IconPill,
  },
  {
    id: 'specialists',
    eyebrow: 'Specialist consultation services',
    title: 'Specialists, closer to home',
    lead: 'Visiting specialists hold clinics at Livora, and where you need care we do not provide, we refer you to the right place.',
    items: [
      '<strong>Visiting medical specialists</strong>',
      '<strong>Specialist referrals</strong> and consultations',
      '<strong>Visiting orthodontic</strong> and other dental specialists',
    ],
    icon: IconUsers,
    reverse: true,
    sand: true,
  },
  {
    id: 'reports-corporate',
    eyebrow: 'Other medical services',
    title: 'Reports, packages and services for employers',
    lead: 'Paperwork and arrangements for individuals, employers and institutions, handled by the same team that looks after your care.',
    items: [
      '<strong>Medical reports</strong> and assessments',
      '<strong>Health screening packages</strong>',
      '<strong>Corporate and institutional</strong> medical services',
      '<strong>Referral services</strong> for specialised investigations and treatment',
    ],
    icon: IconDocument,
  },
  {
    id: 'dental',
    eyebrow: 'Dental care',
    title: 'Check-ups, fillings and children’s dentistry',
    lead: 'Dentistry has always been at the heart of Livora. A check-up here is a full examination, not a glance and a goodbye, and it is the appointment that keeps problems small.',
    items: [
      '<strong>Full dental examinations</strong>, with digital X-rays where needed',
      '<strong>Scaling and polishing</strong>, and treatment for gum disease',
      '<strong>Tooth-coloured fillings</strong>, usually done in one visit',
      '<strong>Root canal treatment</strong> to save an infected tooth',
      '<strong>Extractions</strong>, including wisdom teeth',
      '<strong>Children’s dentistry</strong>, from the first teeth onwards',
    ],
    icon: IconTooth,
    reverse: true,
    sand: true,
  },
  {
    id: 'dental-advanced',
    eyebrow: 'Restorative, cosmetic & orthodontic dentistry',
    title: 'Repairing, replacing and straightening teeth',
    lead: 'When a tooth is damaged or missing, or you want to change how your smile looks. Every plan is priced in writing before any work begins.',
    items: [
      '<strong>Crowns and bridges</strong> to rebuild damaged teeth and fill gaps',
      '<strong>Dentures</strong>, including implant-retained dentures',
      '<strong>Dental implants</strong> to replace missing teeth',
      '<strong>Braces and clear aligners</strong>, with our visiting orthodontic specialist',
      '<strong>Teeth whitening and veneers</strong>',
    ],
    icon: IconCrown,
  },
];

// Divides the page into its medical and dental halves.
function GroupHeading({ id, eyebrow, title, lead }) {
  return (
    <section id={id} className="bg-ink pt-s6 pb-s5 scroll-mt-[60px]">
      <div className="container">
        <SectionHead eyebrow={eyebrow} title={title} lead={lead} light className="!mb-0" />
      </div>
    </section>
  );
}

export default function Services() {
  const settings = useSiteSettings();
  return (
    <>
      <Seo
        title="Medical & Dental Services in Livingstone | Livora"
        description="Doctor consultations, lab tests, nursing, maternal and child health, chronic care, medicals, a pharmacy, specialists and dentistry at Livora, Livingstone."
        path="/services"
      />

      <PageHero
        image="/img/patient-smiling-portrait.jpg"
        crumb="Services"
        title="Medical and dental care,<br>under one roof"
        lead="Consultations, nursing, laboratory tests, a pharmacy, visiting specialists and dentistry, all in one place, with one team and one set of records."
      >
        <div className="flex flex-wrap gap-s2 mt-s4">
          <a href="#medical-services" className="btn btn--white">
            Medical services
          </a>
          <a href="#dental-services" className="btn btn--ghost-light">
            Dental services
          </a>
        </div>
      </PageHero>

      <SectionNav groups={NAV_GROUPS} label="Services on this page" />

      <GroupHeading
        id="medical-services"
        eyebrow="Medical services"
        title="Everyday health, tests<br>and ongoing care"
        lead="Nine areas of care, from a first consultation to the tests, nursing and medicines that go with it."
      />
      {SERVICES.map((s) => (
        <div key={s.id}>
          {s.id === FIRST_DENTAL && (
            <GroupHeading
              id="dental-services"
              eyebrow="Dental services"
              title="Full dentistry,<br>as it has always been"
              lead="Check-ups, repairs, replacements and straighter teeth, from the dental team Livora started with."
            />
          )}
          <ServiceRow {...s} bookService={BOOK_SERVICE[s.id]} />
        </div>
      ))}

      <section className="py-s6">
        <div className="container">
          <EmergencyBand
            eyebrow="Urgent care"
            title="Need to be seen today?"
            body={`A fever that may be malaria, a wound that needs dressing, a minor injury or a painful tooth. Call us ${settings.whenOpen} and we will tell you the earliest time we can see you. For anything life-threatening, go straight to the nearest hospital.`}
            secondaryLabel="Urgent care"
            secondaryHref="/emergency"
            wrap={false}
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
