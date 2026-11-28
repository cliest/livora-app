import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet } from 'react-router-dom';
import { api } from '../../admin/api.js';
import AdminLayout from './AdminLayout.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';

// The dashboard's shape while the session check runs: sidebar, heading and
// a row of cards, so the real page drops into place instead of popping in.
function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen flex bg-sand">
      <span className="sr-only">Loading the dashboard…</span>
      <aside className="w-[240px] flex-none bg-ink px-s3 py-s4 max-[767px]:hidden">
        <Skeleton className="h-5 w-24 mb-2 !bg-white/15" />
        <Skeleton className="h-3 w-14 mb-s5 !bg-white/10" />
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-4 w-[70%] mb-5 !bg-white/10" />
        ))}
      </aside>
      <main className="flex-1 p-s4 md:p-s5">
        <Skeleton className="h-8 w-48 mb-s4" />
        <div className="grid sm:grid-cols-3 gap-s3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white border border-line rounded-[18px] p-s4">
              <Skeleton className="h-9 w-14 mb-3" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

// Gates every dashboard route (except the sign-in page) behind the
// cookie-session admin auth. Shows the dashboard skeleton until the session
// check resolves, so there's no flash of protected content.
export default function RequireAdmin() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-me'],
    queryFn: api.adminMe,
    retry: false,
  });

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data?.admin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AdminLayout admin={data.admin}>
      <Outlet />
    </AdminLayout>
  );
}
