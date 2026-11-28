import { useEffect, useRef, useState } from 'react';

// A sticky in-page menu for long pages (the Services page): sits just under
// the site header, scrolls sideways on phones, and highlights the section
// currently on screen. `groups` is [{ label, links: [[id, text], …] }, …].
export default function SectionNav({ groups, label = 'On this page' }) {
  const [active, setActive] = useState(groups[0]?.links[0]?.[0]);
  const [top, setTop] = useState(84);
  const scrollerRef = useRef(null);
  const [overflowing, setOverflowing] = useState({ left: false, right: false });

  // Stick directly under the site header, whatever its height at this width.
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return undefined;
    const update = () => setTop(header.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Scroll-spy: the section crossing the upper-middle of the screen is "current".
  useEffect(() => {
    const ids = groups.flatMap((g) => g.links.map(([id]) => id));
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-35% 0px -60% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [groups]);

  // Fade the edges when there is more of the bar to scroll to, so it's
  // obvious that it scrolls.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const update = () =>
      setOverflowing({
        left: scroller.scrollLeft > 4,
        right: scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4,
      });
    update();
    document.fonts?.ready.then(update); // web font widths change the bar's length
    scroller.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    return () => {
      scroller.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  // Keep the current chip visible in the sideways-scrolling bar.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector(`[data-target="${active}"]`);
    if (!scroller || !chip) return;
    const left = chip.offsetLeft - scroller.clientWidth / 2 + chip.clientWidth / 2;
    scroller.scrollTo({ left, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label={label} className="sticky z-[80] bg-white/[.96] backdrop-blur border-b border-line" style={{ top }}>
      <div className="relative">
      {overflowing.left && <span className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 z-[1] bg-gradient-to-r from-white to-transparent" aria-hidden="true" />}
      {overflowing.right && <span className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 z-[1] bg-gradient-to-l from-white to-transparent" aria-hidden="true" />}
      <div ref={scrollerRef} className="max-w-[1440px] mx-auto px-[24px] flex items-center gap-1 overflow-x-auto py-[10px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {groups.map((g, gi) => (
          <div key={g.label} className="flex items-center gap-1 flex-none">
            {gi > 0 && <span className="w-px h-6 bg-line mx-2" aria-hidden="true" />}
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.1em] text-muted flex-none mr-1">{g.label}</span>
            {g.links.map(([id, text]) => (
              <a
                key={id}
                href={`#${id}`}
                data-target={id}
                aria-current={active === id ? 'true' : undefined}
                className={`flex-none px-[9px] py-[7px] text-[0.82rem] font-semibold whitespace-nowrap transition-colors ${
                  active === id ? 'bg-cyan text-white' : 'text-ink hover:bg-sand hover:text-cyan-700'
                }`}
              >
                {text}
              </a>
            ))}
          </div>
        ))}
      </div>
      </div>
    </nav>
  );
}
