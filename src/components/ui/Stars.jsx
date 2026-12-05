/* eslint-disable react/prop-types */
import { LuStar } from "react-icons/lu";

export default function Stars({ rating = 0, count, size = 14 }) {
  if (!rating) return null;
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5`}>
      <span className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <LuStar key={i} size={size} className={i <= Math.round(rating) ? "fill-gold text-gold" : "text-sand"} />
        ))}
      </span>
      {count ? <span className="text-xs text-ink-muted">({count})</span> : null}
    </span>
  );
}
