// A row of single-choice filter buttons, e.g. department or status. `tabs`
// is [value, label][]; '' is conventionally "All".
export default function FilterTabs({ tabs, value, onChange, label }) {
  return (
    <div className="flex flex-wrap items-center gap-1 mb-s3" role="group" aria-label={label}>
      {tabs.map(([tab, text]) => (
        <button
          key={tab}
          type="button"
          aria-pressed={value === tab}
          onClick={() => onChange(tab)}
          className={`px-3 py-[7px] rounded-none text-[0.84rem] font-semibold ${
            value === tab ? 'bg-ink text-white' : 'bg-white border border-line text-ink hover:border-cyan'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
