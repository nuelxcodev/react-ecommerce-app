import { Link } from "react-router-dom";
import { FaCcAmex, FaCcMastercard, FaCcStripe, FaCcVisa, FaFacebookF, FaInstagram, FaPinterestP, FaTwitter } from "react-icons/fa";
import { LuMail } from "react-icons/lu";
import { useCatalog } from "../../context/Data";
import { site } from "../../config/site";

const social = [
  [FaInstagram, "Instagram", site.social.instagram],
  [FaFacebookF, "Facebook", site.social.facebook],
  [FaTwitter, "Twitter", site.social.twitter],
  [FaPinterestP, "Pinterest", site.social.pinterest],
];

const linkCls = "transition hover:text-gold-light";

export default function Footer() {
  const { categories } = useCatalog();
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-white/75">
      {/* decorative orange wave + glow */}
      <svg className="absolute inset-x-0 top-0 h-6 w-full text-gold md:h-9" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h1440v18c-180 34-360 38-540 14S540 4 360 14 90 44 0 30z" fill="currentColor" />
      </svg>
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />

      <div className="container-x relative grid gap-12 pb-14 pt-24 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold text-xl font-extrabold text-white">N</span>
            <span className="font-display text-2xl font-extrabold tracking-tight text-white">Nuelmart</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">Your online store for fashion, timepieces, footwear and technology — authentic products, fast delivery and support that actually answers.</p>
          <div className="mt-7 flex gap-3">
            {social.map(([Icon, label, href]) => (
              <a key={label} href={href} aria-label={label} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:bg-gold hover:text-white"><Icon size={15} /></a>
            ))}
          </div>
        </div>

        <nav aria-label="Shop">
          <h3 className="font-display text-base font-bold text-white">Quick links</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link className={linkCls} to="/">Home</Link></li>
            <li><Link className={linkCls} to="/shop">Shop</Link></li>
            <li><Link className={linkCls} to="/shop?sort=newest">New arrivals</Link></li>
            <li><Link className={linkCls} to="/#about">About us</Link></li>
            <li><Link className={linkCls} to="/contact">Contact</Link></li>
          </ul>
        </nav>

        <nav aria-label="Categories">
          <h3 className="font-display text-base font-bold text-white">Categories</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.name}><Link className={linkCls} to={`/shop?category=${encodeURIComponent(c.name)}`}>{c.name}</Link></li>
            ))}
            <li><Link className={linkCls} to="/account">Track an order</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-base font-bold text-white">Need help?</h3>
          <a href={`mailto:${site.supportEmail}`} className="mt-5 inline-flex items-center gap-2.5 text-sm transition hover:text-gold-light"><LuMail size={16} /> {site.supportEmail}</a>
          <p className="mt-4 text-sm text-white/60">{site.returnDays}-day returns on every order.</p>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-white/50 md:flex-row">
          <p>© {new Date().getFullYear()} Nuelmart. {site.credit}. All rights reserved.</p>
          <div className="flex items-center gap-3 text-2xl text-white/60" aria-label="Accepted payments">
            <FaCcVisa /><FaCcMastercard /><FaCcAmex /><FaCcStripe />
          </div>
        </div>
      </div>
    </footer>
  );
}
