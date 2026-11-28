import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Seo from '../components/Seo.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import ImageCard from '../components/ui/ImageCard.jsx';
import Step from '../components/ui/Step.jsx';
import PriceBlock from '../components/ui/PriceBlock.jsx';
import Accordion from '../components/ui/Accordion.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import PhoneIcon from '../components/layout/PhoneIcon.jsx';
import { IconLab, IconFirstAid, IconStethoscope, IconHeart, IconKid, IconTooth } from '../components/ui/icons.jsx';
import { useSiteSettings } from '../hooks/useSiteSettings.js';
import { api } from '../lib/api.js';
import { escapeHtml } from '../lib/html.js';

// Kept at /emergency so existing links keep working; the page is now about
// same-day urgent care at the clinic, not out-of-hours emergencies.

const HOSPITAL_SIGNS = [
  'Chest pain or pressure',
  'Severe difficulty breathing',
  'Signs of a stroke: face drooping, arm weakness, slurred speech',
  'Collapse, unconsciousness or a fit (seizure)',
  'Heavy bleeding that will not stop',
  'Severe burns or a serious injury',
  'In pregnancy: heavy bleeding, severe pain in the abdomen, or fits',
];

const SAME_DAY = [
  { icon: IconLab, title: 'Fever or suspected malaria', body: 'We can test for malaria here, and the result can often be discussed in the same visit. Malaria can become serious quickly, so do not wait it out.' },
  { icon: IconFirstAid, title: 'Cuts, wounds and minor injuries', body: 'Cleaning and dressing wounds, first aid for minor injuries, and checking whether anything needs more than that.' },
  { icon: IconStethoscope, title: 'Feeling unwell', body: 'Coughs, sore throats, stomach upsets and other common illnesses that are making you miserable and are not getting better.' },
  { icon: IconKid, title: 'A child who is unwell', body: 'Tell us your child’s age and what is wrong when you call, so we can see them as soon as possible.' },
  { icon: IconHeart, title: 'Blood pressure or blood sugar worries', body: 'A reading that worries you, or symptoms you think are linked to diabetes or high blood pressure. We check, explain and advise.' },
  { icon: IconTooth, title: 'Toothache or a dental injury', body: 'Severe toothache, a broken or knocked-out tooth, a lost filling or facial swelling. Our dentists keep time for urgent cases.' },
];

const TOOTHACHE_STEPS = [
  ['Rinse with warm salt water', 'Half a teaspoon of salt in a cup of warm water. It cleans the area and eases inflamed gum tissue.'],
  ['Take your usual painkiller', 'Whatever you would normally take for pain, at the normal dose, swallowed as usual.'],
  ['Cold compress on the outside', 'Against the cheek, twenty minutes on and twenty off. This helps most with swelling and throbbing.'],
  ['Keep your head raised', 'Lying flat increases pressure in the tooth. Prop yourself up on an extra pillow.'],
  ['Do not put aspirin on the gum', 'It burns the soft tissue and makes things worse. Swallow painkillers, never place them against the tooth.'],
];

const ARRIVAL_STEPS = [
  ['Tell us it is urgent', 'Call ahead if you can, so we are ready for you. If you arrive without calling, tell reception it is urgent.'],
  ['We assess you', 'Urgent patients are seen as soon as possible, in order of how unwell they are rather than when they arrived.'],
  ['We find the cause', 'An examination and, where useful, a test done here, such as malaria, blood glucose or a urine test.'],
  ['We treat you, or refer you', 'Most problems are treated the same day. If you need hospital care, we tell you straight away and help arrange it.'],
];

export default function Emergency() {
  const settings = useSiteSettings();
  const { data: priceCategories = [], isLoading: pricesLoading } = useQuery({
    queryKey: ['prices'],
    queryFn: async () => (await api.getPrices()).categories,
  });
  // Urgent-flagged prices, split by the department of their category, so a
  // dental emergency fee is never presented as the price of urgent medical care.
  const urgentItemsFor = (department) =>
    priceCategories
      .filter((c) => (c.department ?? 'DENTAL') === department)
      .flatMap((c) => c.items.filter((i) => i.isEmergency));
  const urgentMedical = urgentItemsFor('MEDICAL');
  const urgentDental = urgentItemsFor('DENTAL');

  const faqs = [
    {
      q: 'Do I need an appointment for urgent care?',
      a: `No, but please call ${escapeHtml(settings.phoneDisplay)} first if you can. It lets us prepare for you and tell you the earliest time we can see you. If you come in without calling, we will see you as soon as we can.`,
    },
    {
      q: 'What if it happens when you are closed?',
      a: 'If it is serious, or you are worried it might be, go to the nearest hospital emergency department. For something that can safely wait, such as a toothache, use the steps on this page and call us as soon as we open.',
    },
    {
      q: 'I think I have malaria. What should I do?',
      a: `Come in or call ${settings.whenOpen}, and we can test you here. Go straight to a hospital instead if the person is very drowsy or confused, has fits, has trouble breathing, or cannot keep fluids down.`,
    },
    {
      q: 'Will you see my child the same day?',
      a: 'If your child is unwell and it cannot wait, call us and we will see them as soon as we can. If a child is struggling to breathe, will not wake properly or has a fit, go to a hospital emergency department immediately.',
    },
    {
      q: 'How much does an urgent visit cost?',
      a: 'You are told the price before any treatment starts. Some typical prices are shown on this page, and the full list is on our pricing page. We take cash, card and mobile money.',
    },
  ];

  return (
    <>
      <Seo
        title="Urgent Care in Livingstone | Same-Day Visits | Livora"
        description={`Same-day care at Livora in Livingstone for fevers and suspected malaria, wounds, minor injuries, unwell children and toothache. ${settings.open247 ? 'Open 24/7.' : 'Call in opening hours.'}`}
        path="/emergency"
      />

      <PageHero
        image="/img/patient-smiling-portrait.jpg"
        crumb="Urgent care"
        title="Need to be seen<br>today?"
        lead={`If you are unwell or hurt and it cannot wait for a routine appointment, call us ${settings.open247 ? 'any time, day or night' : `during opening hours (${escapeHtml(settings.hoursSummary)})`} and we will tell you the earliest time we can see you.`}
      >
        <div className="flex flex-wrap gap-s2 mt-s4">
          <a href={settings.telHref} className="btn btn--coral btn--lg">
            <PhoneIcon />
            Call {settings.phoneDisplay}
          </a>
          <a href={settings.waHref} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-light btn--lg">
            WhatsApp us
          </a>
        </div>
      </PageHero>

      {/* Life-threatening: hospital, not the clinic */}
      <div className="bg-coral py-s5 max-[767px]:py-s4">
        <div className="container">
          <div className="flex flex-wrap gap-s4 items-start">
            <div className="flex-1 min-w-[280px]">
              <h2 className="text-white mb-s2">Life-threatening? Go to hospital now</h2>
              <p className="text-white/[.93] m-0">
                Livora is a clinic, not a hospital emergency department. For any of these, go to the nearest hospital
                or call an ambulance straight away. Do not wait to call us first.
              </p>
            </div>
            <ul className="flex-1 min-w-[280px] text-white font-semibold space-y-1.5 list-disc pl-5 m-0">
              {HOSPITAL_SIGNS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* what we can help with today */}
      <Section>
        <SectionHead
          eyebrow="What we can help with today"
          title="Same-day care for<br>things that can’t wait"
          lead={`If one of these describes you, call us ${settings.whenOpen} rather than waiting for a routine appointment.`}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-s3">
          {SAME_DAY.map((c) => (
            <ImageCard key={c.title} {...c} />
          ))}
        </div>
      </Section>

      {/* toothache when closed */}
      <Section bg="sand">
        <div className="flex flex-wrap gap-s5">
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">When we are closed</span>
            <h2>What to do about a toothache until we open</h2>
            <p className="lead text-muted mb-s4">These will not fix the problem, but they will make the wait more bearable.</p>
            <div className="flex flex-col gap-s3">
              {TOOTHACHE_STEPS.map(([t, b], i) => (
                <Step key={t} n={i + 1} title={t} body={b} />
              ))}
            </div>
          </div>
          <div className="flex-1 min-w-[320px]">
            <img src="/img/tooth-decay-examination.jpg" alt="A tooth being examined with a dental mirror" className="rounded-[18px] w-full mb-s4" />
            <div className="bg-ink-800 rounded-[18px] p-s4">
              <h3 className="text-white">Then call us when we open</h3>
              <p className="text-haze-600">
                Dental pain that lasts more than a day will not go away on its own, and it is simpler and cheaper to
                treat early. If your face or jaw is swelling, or you have a fever with it, do not wait: go to a
                hospital if we are closed.
              </p>
              <p className="text-haze-500 text-[0.9rem] mb-0">{settings.open247 ? settings.hoursSummary : `Opening hours: ${settings.hoursSummary}`}</p>
              <a href={settings.telHref} className="btn btn--coral mt-s3">
                <PhoneIcon />
                Call {settings.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* four arrival steps */}
      <Section>
        <SectionHead eyebrow="What happens when you arrive" title="From arrival to<br>a plan, in four steps" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-s3">
          {ARRIVAL_STEPS.map(([t, b], i) => (
            <Step key={t} n={i + 1} title={t} body={b} />
          ))}
        </div>
      </Section>

      {/* urgent pricing */}
      <Section bg="sand">
        <div className="flex flex-wrap gap-s5">
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">Urgent care costs</span>
            <h2>What an urgent visit costs</h2>
            <p className="lead text-muted">
              You get the price before we treat you, even when it is urgent. We take cash, card and mobile money.
            </p>
            <div className="flex flex-wrap gap-s2 mt-s4">
              <Link to="/pricing" className="btn btn--primary">
                Full price list
              </Link>
              <Link to="/book?service=emergency" className="btn btn--outline">
                Book an appointment
              </Link>
            </div>
          </div>
          <div className="flex-1 min-w-[320px] flex flex-col gap-s3">
            <PriceBlock
              icon={IconStethoscope}
              title="Urgent medical care"
              rows={urgentMedical.map((item) => [item.name, item.price])}
              loading={pricesLoading}
              note={
                !pricesLoading && urgentMedical.length === 0
                  ? 'Urgent medical visits are priced individually for now. Call us and we will tell you the cost before you come in.'
                  : undefined
              }
            />
            <PriceBlock
              icon={IconTooth}
              title="Urgent dental care"
              rows={urgentDental.map((item) => [item.name, item.price])}
              loading={pricesLoading}
              note={
                !pricesLoading && urgentDental.length === 0
                  ? 'Call us and we will tell you the cost before you come in.'
                  : undefined
              }
            />
            <p className="text-[0.85rem] text-muted m-0">
              Prices in Zambian Kwacha and indicative only. Your exact price is confirmed after examination, before
              any treatment starts.
            </p>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section>
        <div className="max-w-[860px] mx-auto">
          <SectionHead eyebrow="Urgent care questions" title="Frequently asked" />
          <Accordion items={faqs} />
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
