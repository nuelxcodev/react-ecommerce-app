import { Suspense } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { m } from "framer-motion";
import { LuArrowUpRight, LuInbox, LuLayoutDashboard, LuLogOut, LuPackage, LuShoppingCart } from "react-icons/lu";
import { useAuth } from "../../context/Auth";
import PageLoader from "../layout/PageLoader";

const links = [
  ["/admin", "Dashboard", LuLayoutDashboard, true],
  ["/admin/products", "Products", LuPackage],
  ["/admin/orders", "Orders", LuShoppingCart],
  ["/admin/inbox", "Inbox", LuInbox],
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const item = ({ isActive }) => `flex items-center gap-3 whitespace-nowrap px-4 py-3 text-[12px] font-medium uppercase tracking-wide2 transition ${isActive ? "bg-gold text-ink" : "text-ivory/70 hover:bg-ivory/10 hover:text-ivory"}`;

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-ink lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-8">
          <Link to="/admin" className="font-display text-xl uppercase tracking-[0.28em] text-ivory">Nuelmart</Link>
          <p className="hidden text-[10px] uppercase tracking-luxe text-gold-light lg:mt-2 lg:block">Admin console</p>
          <Link to="/" className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide2 text-ivory/60 hover:text-ivory lg:hidden">Store <LuArrowUpRight size={14} /></Link>
        </div>
        <nav className="scrollbar-none flex overflow-x-auto px-2 pb-2 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0" aria-label="Admin">
          {links.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} className={item}><Icon size={17} /> {label}</NavLink>)}
        </nav>
        <div className="hidden border-t border-ivory/10 p-4 lg:block">
          <p className="truncate px-1 text-xs text-ivory/50">{user?.email}</p>
          <Link to="/" className="mt-3 flex items-center gap-2 px-1 py-2 text-xs uppercase tracking-wide2 text-ivory/70 hover:text-ivory">View storefront <LuArrowUpRight size={14} /></Link>
          <button onClick={logout} className="flex items-center gap-2 px-1 py-2 text-xs uppercase tracking-wide2 text-ivory/70 hover:text-ivory"><LuLogOut size={14} /> Sign out</button>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <Suspense fallback={<PageLoader />}>
          <m.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Outlet />
          </m.div>
        </Suspense>
      </main>
    </div>
  );
}
