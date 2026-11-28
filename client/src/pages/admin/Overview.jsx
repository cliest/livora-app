// Dashboard: Overview. Counts of pending and upcoming work, whether the clinic
// is open now, and shortcuts to the content pages.
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Seo from '../../components/Seo.jsx';
import { api } from '../../admin/api.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useSiteSettings } from '../../hooks/useSiteSettings.js';
import { openStatus } from '../../lib/hours.js';
import { DEPARTMENT_LABELS } from '../../lib/services.js';

export default function AdminOverview() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-summary'], queryFn: api.adminSummary });
  const settings = useSiteSettings();
  const status = openStatus(settings.openingHours);

  const cards = [
    { label: 'Pending bookings', value: data?.pendingBookings, to: '/bookings' },
    { label: 'Pending messages', value: data?.pendingMessages, to: '/messages' },
    { label: 'Upcoming bookings (today on)', value: data?.todaysBookings, to: '/bookings' },
  ];

  const byDepartment = Object.entries(data?.pendingByDepartment ?? {}).filter(([, n]) => n > 0);

  return (
    <div>
      <Seo title="Admin Overview | Livora" description="Staff dashboard." path="/" noindex />
      <div className="flex flex-wrap items-end justify-between gap-s2 mb-s4">
        <h1 className="text-[1.6rem] m-0">Overview</h1>
        <span className="inline-flex items-center gap-2 text-[0.88rem] font-semibold text-ink">
          {status.open ? <span className="pulse-dot" /> : <span className="w-2 h-2 bg-haze-700 flex-none" aria-hidden="true" />}
          {status.label}
          <span className="font-normal text-muted">· {settings.hoursSummary}</span>
        </span>
      </div>

      <div className="grid sm:grid-cols-3 gap-s3 mb-s5">
        {cards.map((c, i) => (
          <Link key={c.label} to={c.to} className="bg-white border border-line rounded-[18px] p-s4 hover:shadow-card transition-shadow">
            <span className="block text-[2.2rem] font-extrabold text-cyan leading-none">
              {isLoading ? <Skeleton className="h-[2.2rem] w-14" /> : c.value}
            </span>
            <span className="text-[0.9rem] text-muted">{c.label}</span>
            {i === 0 && (
              <span className="block mt-2 text-[0.8rem] text-muted min-h-[1.2em]">
                {isLoading ? (
                  <Skeleton className="h-3 w-40" />
                ) : byDepartment.length > 0 ? (
                  byDepartment.map(([d, n]) => `${DEPARTMENT_LABELS[d]} ${n}`).join(' · ')
                ) : (
                  'Nothing waiting'
                )}
              </span>
            )}
          </Link>
        ))}
      </div>

      <div className="bg-white border border-line rounded-[18px] p-s4 mb-s4">
        <h2 className="text-[1.1rem] mb-s3">Manage site content</h2>
        <div className="flex flex-wrap gap-s2">
          <Link to="/settings" className="btn btn--outline btn--sm">Contact details & opening hours</Link>
          <Link to="/team" className="btn btn--outline btn--sm">Team members</Link>
          <Link to="/testimonials" className="btn btn--outline btn--sm">Testimonials</Link>
          <Link to="/prices" className="btn btn--outline btn--sm">Prices</Link>
          <Link to="/accreditations" className="btn btn--outline btn--sm">Accreditations</Link>
        </div>
      </div>

      <div className="bg-white border border-line rounded-[18px] p-s4">
        <h2 className="text-[1.1rem] mb-s3">Access</h2>
        <div className="flex flex-wrap gap-s2">
          <Link to="/users" className="btn btn--outline btn--sm">Admin users</Link>
        </div>
      </div>
    </div>
  );
}
