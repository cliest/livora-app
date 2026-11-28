// A titled card of price rows ("Malaria test ..... from K120"), with a skeleton
// while loading. Names and prices come from the dashboard, so they are always
// rendered as text.
import { LoadingRegion, PriceRowsSkeleton } from './Skeleton.jsx';

export default function PriceBlock({ icon: Icon, title, rows, note, loading = false }) {
  return (
    <div className="bg-white border border-line rounded-[18px] p-s4 h-full">
      <h3 className="flex items-center gap-3 mb-s3">
        <Icon className="w-[22px] h-[22px] text-cyan flex-none" />
        {title}
      </h3>
      {loading ? (
        <LoadingRegion label="Loading prices">
          <PriceRowsSkeleton />
        </LoadingRegion>
      ) : (
        rows.map(([name, price]) => (
          <div key={name} className="flex items-baseline gap-3 py-[13px] border-b border-dashed border-line last:border-0">
            <span className="text-[0.97rem] font-semibold text-ink">{name}</span>
            <span className="flex-1 border-b border-dotted border-line-deep -translate-y-1" />
            <span className="text-[0.97rem] font-extrabold text-cyan-700 whitespace-nowrap flex-none">{price}</span>
          </div>
        ))
      )}
      {note && <p className="text-[0.85rem] text-muted mt-s3">{note}</p>}
    </div>
  );
}
