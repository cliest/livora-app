import { Link } from 'react-router-dom';

// Shown in place of a list that has nothing in it yet (no prices, no team
// profiles…), so the section explains itself instead of sitting blank.
export default function EmptyState({ icon: Icon, title, body, actionLabel, actionHref, className = '' }) {
  return (
    <div className={`flex flex-col items-center text-center gap-2 border border-dashed border-line-deep rounded-[18px] bg-white px-s4 py-s5 ${className}`}>
      {Icon && (
        <span className="inline-flex items-center justify-center w-[54px] h-[54px] bg-sand-deep text-cyan-700 mb-1" aria-hidden="true">
          <Icon className="w-[26px] h-[26px]" />
        </span>
      )}
      <h3 className="text-[1.15rem] m-0">{title}</h3>
      {body && <p className="text-muted text-[0.95rem] max-w-[460px] m-0">{body}</p>}
      {actionLabel &&
        (actionHref.startsWith('/') ? (
          <Link to={actionHref} className="btn btn--outline btn--sm mt-2">
            {actionLabel}
          </Link>
        ) : (
          <a href={actionHref} className="btn btn--outline btn--sm mt-2">
            {actionLabel}
          </a>
        ))}
    </div>
  );
}
