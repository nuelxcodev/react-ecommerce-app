import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { LuChevronDown, LuHeart, LuLayoutDashboard, LuLogOut, LuMenu, LuPackage, LuSearch, LuShoppingBag, LuUser, LuX } from "react-icons/lu";
import { toast } from "react-toastify";
import { useAuth } from "../../context/Auth";
import { useCatalog, useShopConfig } from "../../context/Data";
import { useCart, useWishlist } from "../../context/Store";
import { useUI } from "../../context/UI";
import { useClickOutside, useLockBody } from "../../hooks";
import { money } from "../../lib/format";
import { site } from "../../config/site";

const linkCls = "link-underline text-[14px] font-semibold text-ink/80 transition hover:text-ink aria-[current=page]:text-ink";

function Badge({ n }) {
  if (!n) return null;
  return <span key={n} className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] animate-pop place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-white">{n > 99 ? "99+" : n}</span>;
}

export default function Nav() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const { setCartOpen, setSearchOpen } = useUI();
  const { categories } = useCatalog();
  const { freeThreshold } = useShopConfig();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const [collections, setCollections] = useState(false);
  const accountRef = useClickOutside(() => setAccount(false));
  useLockBody(menu);

  useEffect(() => { setMenu(false); setAccount(false); setCollections(false); }, [pathname]);

  const signOut = () => {
    logout();
    setAccount(false);
    toast("You've been signed out.", { className: "nm-toast" });
    navigate("/");
  };

  return (
    <>
      {freeThreshold > 0 && (
        <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-white/90">
          Free shipping on orders over <span className="font-bold text-gold-light">{money(freeThreshold)}</span>
        </div>
      )}
      <header className="sticky top-0 z-50 border-b border-sand/70 bg-ivory/90 backdrop-blur-md">
        <div className="container-x flex h-[68px] items-center gap-4 md:h-[76px] lg:gap-8">
          <button className="-ml-2 grid h-11 w-11 place-items-center lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}><LuMenu size={24} /></button>

          <Link to="/" aria-label="Nuelmart home" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold text-lg font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(255,107,26,0.9)]">N</span>
            <span className="leading-none">
              <span className="block font-display text-[22px] font-extrabold tracking-tight">Nuelmart</span>
              <span className="mt-0.5 hidden text-[10px] font-medium text-ink-muted sm:block">{site.tagline}</span>
            </span>
          </Link>

          <nav className="mx-auto hidden items-center gap-8 lg:flex" aria-label="Primary">
            <NavLink to="/" end className={linkCls}>Home</NavLink>
            <NavLink to="/shop" end className={linkCls}>Shop</NavLink>
            <Link to="/shop?sort=newest" className={linkCls}>New Arrivals</Link>
            <div className="relative" onMouseEnter={() => setCollections(true)} onMouseLeave={() => setCollections(false)}>
              <button className={`${linkCls} inline-flex items-center gap-1`} aria-expanded={collections} onClick={() => setCollections((v) => !v)}>
                Categories <LuChevronDown size={14} className={`transition-transform ${collections ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {collections && categories.length > 0 && (
                  <m.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }} className="absolute left-0 top-full z-10 w-64 rounded-2xl border border-sand bg-white p-2 shadow-lift">
                    {categories.map((c) => (
                      <li key={c.name}>
                        <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-bone">
                          <span>{c.name}</span><span className="rounded-full bg-bone px-2 py-0.5 text-xs text-ink-muted">{c.count}</span>
                        </Link>
                      </li>
                    ))}
                  </m.ul>
                )}
              </AnimatePresence>
            </div>
            <Link to="/#about" className={linkCls}>About</Link>
            <Link to="/contact" className={linkCls}>Contact</Link>
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="hidden h-11 w-56 items-center gap-2.5 rounded-full border border-sand bg-white px-4 text-sm text-ink/45 transition hover:border-gold xl:flex">
              <span className="flex-1 text-left">Search products…</span><LuSearch size={18} className="text-ink" />
            </button>
            <button className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-bone xl:hidden" aria-label="Search" onClick={() => setSearchOpen(true)}><LuSearch size={21} /></button>

            <div className="relative" ref={accountRef}>
              <button className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-bone hover:text-gold-dark" aria-label="Account" aria-expanded={account} onClick={() => (user ? setAccount((v) => !v) : navigate("/login"))}><LuUser size={21} /></button>
              <AnimatePresence>
                {account && user && (
                  <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }} className="absolute right-0 top-full z-10 mt-2 w-64 rounded-2xl border border-sand bg-white p-2 shadow-lift">
                    <div className="border-b border-sand px-3 pb-3 pt-2"><p className="eyebrow">Signed in</p><p className="mt-1 truncate text-sm">{user.email}</p></div>
                    <Link to="/account" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-bone"><LuPackage size={17} /> My orders</Link>
                    <Link to="/wishlist" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-bone"><LuHeart size={17} /> Wishlist</Link>
                    {isAdmin && <Link to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gold-dark hover:bg-bone"><LuLayoutDashboard size={17} /> Admin console</Link>}
                    <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm hover:bg-bone"><LuLogOut size={17} /> Sign out</button>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/wishlist" className="relative hidden h-11 w-11 place-items-center rounded-full transition hover:bg-bone hover:text-gold-dark sm:grid" aria-label={`Wishlist (${wishCount})`}><LuHeart size={21} /><Badge n={wishCount} /></Link>
            <button className="relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-bone hover:text-gold-dark" aria-label={`Open cart (${count} items)`} onClick={() => setCartOpen(true)}><LuShoppingBag size={21} /><Badge n={count} /></button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <AnimatePresence>
        {menu && (
          <m.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/50" onClick={() => setMenu(false)} />
            <m.nav aria-label="Mobile" className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col rounded-r-3xl bg-ivory p-7" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-extrabold tracking-tight">Nuelmart<span className="text-gold">.</span></span>
                <button aria-label="Close menu" onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center"><LuX size={24} /></button>
              </div>
              <ul className="mt-10 space-y-1 overflow-y-auto">
                {[["Shop all", "/shop"], ["New arrivals", "/shop?sort=newest"], ...categories.map((c) => [c.name, `/shop?category=${encodeURIComponent(c.name)}`]), ["About", "/#about"], ["Contact", "/contact"], ["Wishlist", "/wishlist"]].map(([label, to], i) => (
                  <m.li key={label + to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04 }}>
                    <Link to={to} className="block border-b border-sand/70 py-3.5 font-display text-2xl font-bold">{label}</Link>
                  </m.li>
                ))}
              </ul>
              <div className="mt-auto pt-8 text-sm">
                {user ? (
                  <div className="space-y-3"><p className="truncate text-ink-muted">{user.email}</p><Link to="/account" className="block underline">My orders</Link>{isAdmin && <Link to="/admin" className="block text-gold-dark underline">Admin console</Link>}<button onClick={signOut} className="underline">Sign out</button></div>
                ) : (
                  <Link to="/login" className="btn btn-primary w-full">Sign in / Register</Link>
                )}
              </div>
            </m.nav>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
