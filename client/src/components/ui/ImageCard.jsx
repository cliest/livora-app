import { Link } from 'react-router-dom';
import IconPanel from './IconPanel.jsx';

/**
 * The image-led card used across "What we do", "Our technology", "What we
 * promise", and the urgent-care symptom grid — .card--media in the source
 * CSS. Pass `icon` instead of `image` where there's no suitable photo.
 */
export default function ImageCard({ image, icon, alt, title, body, items, linkText, linkHref, dark = false }) {
  return (
    <article className={`card--media flex flex-col h-full rounded-[18px] overflow-hidden border ${dark ? 'bg-ink-800 border-transparent' : 'bg-white border-line'}`}>
      {image ? (
        <div className="card-media">
          <img src={image} alt={alt} loading="lazy" />
        </div>
      ) : (
        <IconPanel icon={icon} dark={dark} className="aspect-[16/10]" />
      )}
      <div className="flex flex-col flex-1 p-s4">
        <h3 className={`text-[25.6px] font-bold mb-[10px] ${dark ? 'text-white' : 'text-ink'}`}>{title}</h3>
        <p className={`text-[15.36px] leading-[1.7] ${dark ? 'text-haze-600' : 'text-muted'} ${items ? 'mb-0' : ''}`}>
          {body}
        </p>
        {items && (
          <ul className="card-list">
            {items.map((i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: i }} />
            ))}
          </ul>
        )}
        {linkHref && (
          <Link to={linkHref} className="inline-flex items-center gap-2 text-[14.72px] font-bold text-cyan-700 hover:text-coral-600 mt-auto pt-s3 group">
            {linkText}
            <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </Link>
        )}
      </div>
    </article>
  );
}
