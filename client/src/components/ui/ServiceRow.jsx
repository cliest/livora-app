import { Link } from 'react-router-dom';
import IconPanel from './IconPanel.jsx';

// One service section. `icon` stands in for `image` where there's no
// suitable photo yet.
// `bookService` (a booking-form key like 'lab-test') pre-selects that service
// on the Book page.
export default function ServiceRow({ id, eyebrow, title, lead, items, image, icon, alt, reverse = false, sand = false, bookLabel = 'Book an appointment', bookService }) {
  const media = (
    <div className="flex-1 min-w-[320px]">
      {image ? (
        <img src={image} alt={alt} className="rounded-[18px] w-full aspect-[4/3] object-cover" loading="lazy" />
      ) : (
        <IconPanel icon={icon} className={`rounded-[18px] w-full aspect-[4/3] max-[767px]:aspect-[16/7] ${sand ? '!bg-white' : ''}`} />
      )}
    </div>
  );
  const copy = (
    <div className="flex-1 min-w-[320px]">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p className="lead text-muted">{lead}</p>
      <ul className="checklist">
        {items.map((i) => (
          <li key={i} dangerouslySetInnerHTML={{ __html: i }} />
        ))}
      </ul>
      <div className="flex flex-wrap gap-s2 mt-s4">
        <Link to={bookService ? `/book?service=${bookService}` : "/book"} className="btn btn--primary">
          {bookLabel}
        </Link>
        <Link to="/pricing" className="btn btn--outline">
          See prices
        </Link>
      </div>
    </div>
  );

  return (
    <section id={id} className={`scroll-mt-[60px] py-16 max-[1024px]:py-14 max-[767px]:py-12 ${sand ? 'bg-sand' : 'bg-white'}`}>
      <div className="container">
        <div className="flex flex-wrap items-center gap-s5">
          {reverse ? (
            <>
              {copy}
              {media}
            </>
          ) : (
            <>
              {media}
              {copy}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
