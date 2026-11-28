// Page frame for every public page: header, the page itself, footer, and the
// call / book bar fixed to the bottom of the screen on phones.
import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import MobileCallbar from './MobileCallbar.jsx';
import JsonLd, { clinicSchema } from '../JsonLd.jsx';
import { useSiteSettings } from '../../hooks/useSiteSettings.js';

export default function Layout() {
  const settings = useSiteSettings();
  return (
    <div className="pb-[76px] lg:pb-0">
      {/* The clinic's name, address, phone and hours for search engines. */}
      <JsonLd data={clinicSchema(settings)} />
      <a
        href="#main"
        className="absolute -left-full top-0 z-[999] bg-ink text-white px-5 py-3 rounded-br-lg focus:left-0"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <MobileCallbar />
    </div>
  );
}
