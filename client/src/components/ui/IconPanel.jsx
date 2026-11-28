// Stands in for a photo where the site doesn't have a suitable one yet (the
// photo library is all dentistry; the medical services need their own). A
// soft brand-coloured panel with one large icon, sized like the photo it
// replaces. Decorative only.
export default function IconPanel({ icon: Icon, className = '', dark = false }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center ${dark ? 'bg-ink-700' : 'bg-sand-deep'} ${className}`}
    >
      <Icon className={`w-[38%] max-w-[150px] h-auto ${dark ? 'text-cyan' : 'text-cyan-700'} opacity-90`} strokeWidth={1.25} />
    </div>
  );
}
