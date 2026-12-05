import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <div className="grid min-h-[65vh] place-items-center px-6 text-center">
      <div>
        <p className="font-display text-[9rem] leading-none text-gold/70">404</p>
        <h1 className="mt-2 font-display text-4xl">This page has slipped away.</h1>
        <p className="mt-3 text-sm text-ink-muted">The link may be broken or the page may have moved.</p>
        <Link to="/shop" className="btn btn-primary mt-8">Continue shopping</Link>
      </div>
    </div>
  );
}
