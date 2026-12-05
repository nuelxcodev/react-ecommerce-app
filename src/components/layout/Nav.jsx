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

const linkCls = "link-underline text-[12px] font-medium uppercase tracking-wide2";

function Badge({ n }) {
  if (!n) return null;
  return <span key={n} className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] animate-pop place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">{n > 99 ? "99+" : n}</span>;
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
        <div className="bg-ink px-4 py-2 text-center text-[11px] uppercase tracking-wide2 text-ivory/90">
          Complimentary shipping on orders over <span className="text-gold-light">{money(freeThreshold)}</span>
        </div>
      )}
      <header className="sticky top-0 z-50 border-b border-sand/70 bg-ivory/90 backdrop-blur-md">
        <div className="container-x grid h-[68px] grid-cols-[1fr_auto_1fr] items-center md:h-[78px]">
          {/* left */}
          <div className="flex items-center">
            <button className="-ml-2 grid h-11 w-11 place-items-center lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}><LuMenu size={24} /></button>
            <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
              <NavLink to="/shop" end className={linkCls}>Shop</NavLink>
              <Link to="/shop?sort=newest" className={linkCls}>New Arrivals</Link>
              <div className="relative" onMouseEnter={() => setCollections(true)} onMouseLeave={() => setCollections(false)}>
                <button className={`${linkCls} inline-flex items-center gap-1`} aria-expanded={collections} onClick={() => setCollections((v) => !v)}>
                  Collections <LuChevronDown size={14} className={`transition-transform ${collections ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {collections && categories.length > 0 && (
                    <m.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }} className="absolute left-0 top-full z-10 w-64 border border-sand bg-ivory p-3 shadow-lift">
                      {categories.map((c) => (
                        <li key={c.name}>
                          <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="flex items-center justify-between px-3 py-2.5 text-sm transition hover:bg-bone">
                            <span className="font-display text-lg">{c.name}</span><span className="text-xs text-ink-muted">{c.count}</span>
                          </Link>
                        </li>
                      ))}
                    </m.ul>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </div>

          {/* centre */}
          <Link to="/" aria-label="Nuelmart home" className="text-center font-display text-[26px] font-medium uppercase leading-none tracking-[0.32em] md:text-[30px]">
            Nuelmart
          </Link>

          {/* right */}
          <div className="flex items-center justify-end gap-0.5 md:gap-1.5">
            <nav className="mr-5 hidden items-center gap-9 xl:flex" aria-label="Secondary">
              <Link to="/#about" className={linkCls}>About</Link>
              <Link to="/contact" className={linkCls}>Contact</Link>
            </nav>
            <button className="grid h-11 w-11 place-items-center transition hover:text-gold-dark" aria-label="Search" onClick={() => setSearchOpen(true)}><LuSearch size={21} /></button>

            <div className="relative" ref={accountRef}>
              <button className="grid h-11 w-11 place-items-center transition hover:text-gold-dark" aria-label="Account" aria-expanded={account} onClick={() => (user ? setAccount((v) => !v) : navigate("/login"))}><LuUser size={21} /></button>
              <AnimatePresence>
                {account && user && (
                  <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }} className="absolute right-0 top-full z-10 mt-2 w-64 border border-sand bg-ivory p-2 shadow-lift">
                    <div className="border-b border-sand px-3 pb-3 pt-2"><p className="eyebrow">Signed in</p><p className="mt-1 truncate text-sm">{user.email}</p></div>
                    <Link to="/account" className="flex items-center gap-3 px-3 py-3 text-sm hover:bg-bone"><LuPackage size={17} /> My orders</Link>
                    <Link to="/wishlist" className="flex items-center gap-3 px-3 py-3 text-sm hover:bg-bone"><LuHeart size={17} /> Wishlist</Link>
                    {isAdmin && <Link to="/admin" className="flex items-center gap-3 px-3 py-3 text-sm text-gold-dark hover:bg-bone"><LuLayoutDashboard size={17} /> Admin console</Link>}
                    <button onClick={signOut} className="flex w-full items-center gap-3 px-3 py-3 text-left text-sm hover:bg-bone"><LuLogOut size={17} /> Sign out</button>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/wishlist" className="relative hidden h-11 w-11 place-items-center transition hover:text-gold-dark sm:grid" aria-label={`Wishlist (${wishCount})`}><LuHeart size={21} /><Badge n={wishCount} /></Link>
            <button className="relative grid h-11 w-11 place-items-center transition hover:text-gold-dark" aria-label={`Open bag (${count} items)`} onClick={() => setCartOpen(true)}><LuShoppingBag size={21} /><Badge n={count} /></button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <AnimatePresence>
        {menu && (
          <m.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/50" onClick={() => setMenu(false)} />
            <m.nav aria-label="Mobile" className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-ivory p-7" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl uppercase tracking-[0.3em]">Nuelmart</span>
                <button aria-label="Close menu" onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center"><LuX size={24} /></button>
              </div>
              <ul className="mt-10 space-y-1 overflow-y-auto">
                {[["Shop all", "/shop"], ["New arrivals", "/shop?sort=newest"], ...categories.map((c) => [c.name, `/shop?category=${encodeURIComponent(c.name)}`]), ["About", "/#about"], ["Contact", "/contact"], ["Wishlist", "/wishlist"]].map(([label, to], i) => (
                  <m.li key={label + to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04 }}>
                    <Link to={to} className="block border-b border-sand/70 py-3.5 font-display text-3xl">{label}</Link>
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
