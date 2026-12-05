/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

export default function EmptyState({ icon: Icon, title, text, cta, to = "/shop" }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
      {Icon && <span className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-bone text-gold-dark"><Icon size={26} /></span>}
      <h2 className="font-display text-3xl">{title}</h2>
      {text && <p className="mt-3 text-sm leading-relaxed text-ink-muted">{text}</p>}
      {cta && <Link to={to} className="btn btn-primary mt-8">{cta}</Link>}
    </div>
  );
}
