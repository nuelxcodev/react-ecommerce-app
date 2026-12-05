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

export default function Footer() {
  const { categories } = useCatalog();
  return (
    <footer className="mt-24 bg-ink text-ivory/80">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl uppercase tracking-[0.3em] text-ivory">Nuelmart</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/60">A considered selection of fashion, timepieces, footwear and technology — authentic, beautifully presented and delivered with care.</p>
          <div className="mt-7 flex gap-3">
            {social.map(([Icon, label, href]) => (
              <a key={label} href={href} aria-label={label} className="grid h-10 w-10 place-items-center border border-ivory/20 transition hover:border-gold hover:text-gold"><Icon size={15} /></a>
            ))}
          </div>
        </div>

        <nav aria-label="Shop">
          <h3 className="eyebrow !text-gold-light">Shop</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link className="transition hover:text-gold-light" to="/shop">All pieces</Link></li>
            <li><Link className="transition hover:text-gold-light" to="/shop?sort=newest">New arrivals</Link></li>
            {categories.slice(0, 6).map((c) => (
              <li key={c.name}><Link className="transition hover:text-gold-light" to={`/shop?category=${encodeURIComponent(c.name)}`}>{c.name}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Client care">
          <h3 className="eyebrow !text-gold-light">Client care</h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li><Link className="transition hover:text-gold-light" to="/contact">Contact the concierge</Link></li>
            <li><Link className="transition hover:text-gold-light" to="/account">Track an order</Link></li>
            <li><Link className="transition hover:text-gold-light" to="/wishlist">Wishlist</Link></li>
            <li><Link className="transition hover:text-gold-light" to="/#about">About Nuelmart</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="eyebrow !text-gold-light">Get in touch</h3>
          <a href={`mailto:${site.supportEmail}`} className="mt-5 inline-flex items-center gap-2.5 text-sm transition hover:text-gold-light"><LuMail size={16} /> {site.supportEmail}</a>
          <p className="mt-4 text-sm text-ivory/60">{site.returnDays}-day returns on every order.</p>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} Nuelmart. {site.credit}. All rights reserved.</p>
          <div className="flex items-center gap-3 text-2xl text-ivory/60" aria-label="Accepted payments">
            <FaCcVisa /><FaCcMastercard /><FaCcAmex /><FaCcStripe />
          </div>
        </div>
      </div>
    </footer>
  );
}
