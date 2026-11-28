// Dark "book your appointment" band shown near the bottom of most pages.
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../hooks/useSiteSettings.js';

export default function CtaBand() {
  const settings = useSiteSettings();

  return (
    <section className="bg-ink py-s8 max-[1024px]:py-s6">
      <div className="container">
        <div className="flex flex-wrap items-center gap-s5">
          <div className="flex-[1.4] min-w-[280px]">
            <span className="eyebrow eyebrow--light">Ready when you are</span>
            <h2 className="text-white mt-s2">
              Book your appointment
              <br />
              at Livora today
            </h2>
            <p className="lead mt-s3 text-haze-500">
              Tell us what you need and when suits you. {settings.open247 ? 'We' : 'During opening hours we'} usually
              call back to confirm within the hour, and straight away if it is urgent.
            </p>
          </div>
          <div className="flex-1 min-w-[260px]">
            <div className="flex flex-wrap gap-s2">
              <Link to="/book" className="btn btn--primary btn--lg">
                Book Appointment
              </Link>
              <a href={settings.telHref} className="btn btn--ghost-light btn--lg">
                Call {settings.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
