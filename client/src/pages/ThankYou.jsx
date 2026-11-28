// Thank-you page (/thank-you), shown after a booking or message is sent: what
// happens next, a one-tap WhatsApp copy of the booking, and useful tips.
import { Link, useLocation } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Section from '../components/ui/Section.jsx';
import { IconCheckCircle, IconPhone, IconClock, IconIdCard } from '../components/ui/icons.jsx';
import { useSiteSettings } from '../hooks/useSiteSettings.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';

export default function ThankYou() {
  const settings = useSiteSettings();
  const { state } = useLocation();
  const waMessage = state?.waMessage;
  const waUrl = buildWhatsAppUrl(settings.waHref, waMessage);

  return (
    <>
      <Seo
        title="Thank You | Livora"
        description="Thank you for contacting Livora. We will call you back to confirm your appointment."
        path="/thank-you"
        noindex
      />

      {/* Confirmation, with a one-tap WhatsApp copy of the booking */}
      <Section size="default">
        <div className="max-w-[860px] mx-auto text-center">
          <span className="inline-flex items-center justify-center w-[82px] h-[82px] rounded-[24px] bg-cyan text-white mx-auto mb-s2">
            <IconCheckCircle className="w-[38px] h-[38px]" />
          </span>
          <h1>
            Thank you —<br />
            we have your request
          </h1>
          <p className="lead text-muted mt-s3">
            A member of the Livora team will call you back to confirm your appointment.{' '}
            {settings.open247
              ? 'That is usually within the hour.'
              : 'During opening hours that is usually within the hour. If you sent this while we are closed, we will call you when we open.'}
          </p>
          {waMessage && (
            <div className="mt-s4">
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn--coral btn--lg">
                Also send this to us on WhatsApp
              </a>
              <p className="text-[0.85rem] text-muted mt-s2">
                Opens WhatsApp with your details already filled in — just hit send.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-s2 justify-center mt-s5">
            <Link to="/" className="btn btn--primary btn--lg">
              Back to the homepage
            </Link>
            <Link to="/services" className="btn btn--outline btn--lg">
              Browse our services
            </Link>
          </div>
        </div>
      </Section>

      {/* Useful things while you wait */}
      <Section bg="sand" size="sm">
        <div className="max-w-[720px] mx-auto text-center mb-s6">
          <span className="eyebrow justify-center">While you wait</span>
          <h2>A few useful things</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-s3">
          {[
            [IconPhone, 'Need to be seen today?', `Do not wait for the callback. Call us on ${settings.phoneDisplay} ${settings.whenOpen}. For anything life-threatening, go straight to a hospital.`],
            [IconIdCard, 'Bring with you', 'Your NRC, a list of any medication you take, any recent test results, and your antenatal or child health card if you have one.'],
            [IconClock, 'Need to change it?', 'Call or WhatsApp us and we will move your appointment, no charge, no fuss.'],
          ].map(([Icon, title, body]) => (
            <div key={title} className="bg-white border border-line rounded-[18px] p-s4">
              <span className="inline-flex items-center justify-center w-[58px] h-[58px] rounded-2xl bg-sand-deep text-cyan-700 mb-s3">
                <Icon className="w-[27px] h-[27px]" />
              </span>
              <h3>{title}</h3>
              <p className="text-muted">{body}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
