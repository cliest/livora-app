import { useQuery } from '@tanstack/react-query';
import Seo from '../components/Seo.jsx';
import Section from '../components/ui/Section.jsx';
import SectionHead from '../components/ui/SectionHead.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import PriceBlock from '../components/ui/PriceBlock.jsx';
import { LoadingRegion, PriceBlockSkeleton } from '../components/ui/Skeleton.jsx';
import Accordion from '../components/ui/Accordion.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { api } from '../lib/api.js';
import { PRICE_ICON_MAP } from '../lib/priceIcons.js';
import EmptyState from '../components/ui/EmptyState.jsx';
import { IconPriceTag } from '../components/ui/icons.jsx';
import { useSiteSettings } from '../hooks/useSiteSettings.js';

const FAQS = [
  { q: 'Why are some prices “from”?', a: 'Because no two patients need exactly the same thing. A small filling and a deep one, or a single test and a full screening, take different amounts of time and material. The starting price tells you the realistic floor; the price confirmed after your examination tells you the actual number, and that number does not move.' },
  { q: 'Will you tell me the price before you start?', a: 'Always. Nobody at Livora starts a test, procedure or treatment you have not been told the price of and agreed to. If we discover something mid-treatment that changes the plan, we stop, explain it, and let you decide before continuing.' },
  { q: 'Can I pay in instalments?', a: 'For larger treatments, such as braces, implants or major dental work, yes. We will agree a schedule with you before treatment begins. Ask at reception or mention it when you book.' },
  { q: 'Do you still accept NHIMA?', a: 'No. Livora no longer accepts NHIMA, including for urgent visits. Every treatment is paid for directly by cash, card or mobile money, and larger treatments can be split into instalments. Your written quote shows the full amount you will pay before anything begins.' },
  { q: 'Can I pay in US dollars?', a: 'Our prices are set in Kwacha. If you need a USD equivalent for an insurer or employer, ask and we will provide one at the prevailing rate on the day of your quote.' },
];

const PAYMENTS = [
  ['Card', 'Visa and Mastercard accepted at reception.'],
  ['Mobile money', 'Airtel Money and MTN Mobile Money.'],
  ['Cash', 'Paid at reception, receipt issued on the spot.'],
  ['Payment plans', 'Larger treatments can be split into instalments.'],
];

export default function Pricing() {
  const settings = useSiteSettings();
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['prices'],
    queryFn: async () => (await api.getPrices()).categories,
  });

  return (
    <>
      <Seo
        title="Prices | Medical & Dental Care in Livingstone | Livora"
        description="Clear prices in Kwacha for medical and dental care at Livora in Livingstone, told to you before treatment starts. Cash, card, mobile money and payment plans."
        path="/pricing"
      />

      <PageHero image="/img/livora-consultation-room.jpg" crumb="Pricing" title="Prices you see<br>before you sit down" lead="Prices are in Zambian Kwacha, and many are starting prices. Your exact price is confirmed after your examination, and it does not change once you have agreed to it. For anything not listed, ask us." />

      <Section>
        <SectionHead eyebrow="Prices" title="What care costs<br>at Livora" lead="Medical and dental prices in Kwacha. If what you need is not listed, call or message us and we will tell you before you come in." />
        {isLoading ? (
          <LoadingRegion label="Loading prices" className="grid md:grid-cols-2 gap-s3">
            {[0, 1, 2, 3].map((i) => (
              <PriceBlockSkeleton key={i} />
            ))}
          </LoadingRegion>
        ) : categories.length === 0 ? (
          <EmptyState
            icon={IconPriceTag}
            title="Our price list is being updated"
            body="Call or message us and we will tell you what your visit will cost before you come in."
            actionLabel={`Call ${settings.phoneDisplay}`}
            actionHref={settings.telHref}
            className="max-w-[640px] mx-auto"
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-s3">
            {categories.map((c) => (
              <PriceBlock
                key={c.id}
                icon={PRICE_ICON_MAP[c.icon]}
                title={c.title}
                note={c.note}
                rows={c.items.map((item) => [item.name, item.price])}
              />
            ))}
          </div>
        )}
        <p className="text-center text-[0.85rem] text-muted mt-s5 max-w-[780px] mx-auto">
          All prices are in Zambian Kwacha (ZMW) and many are starting prices, shown as a guide only. What you
          need can vary, so your final price is confirmed after examination, before anything begins. Approximate
          USD equivalents can be provided on request.
        </p>
      </Section>

      <Section bg="sand" id="payment">
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-1 min-w-[320px]">
            <span className="eyebrow">Payment</span>
            <h2>Simple ways to pay</h2>
            <p className="lead text-muted">
              Pay at reception the way that suits you. Your total is agreed before anything starts, so there is
              nothing to work out on the day.
            </p>
            <ul className="checklist">
              <li>Your price is confirmed <strong>before</strong> anything starts, not after</li>
              <li>The same payment options apply to urgent visits</li>
              <li>Larger treatments can be split into agreed instalments</li>
              <li>A receipt is issued for every payment</li>
            </ul>
          </div>
          <div className="flex-1 min-w-[320px]">
            <div className="grid grid-cols-2 gap-s2">
              {PAYMENTS.map(([t, b]) => (
                <div key={t} className="bg-white rounded-[18px] p-s3">
                  <h3 className="text-[1.05rem]">{t}</h3>
                  <p className="text-[0.9rem] text-muted">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <div className="max-w-[860px] mx-auto">
          <SectionHead eyebrow="Money questions" title="Frequently asked" />
          <Accordion items={FAQS} />
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
