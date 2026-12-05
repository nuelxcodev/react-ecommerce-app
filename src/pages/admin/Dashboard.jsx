import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { LuDollarSign, LuInbox, LuPackage, LuShoppingCart, LuTriangleAlert, LuUsers } from "react-icons/lu";
import { useDocumentTitle } from "../../hooks";
import { api, errorMessage } from "../../lib/api";
import { formatDate, money } from "../../lib/format";
import { productThumb } from "../../lib/images";
import SmartImage from "../../components/ui/SmartImage";
import Spinner from "../../components/ui/Spinner";
import StatusBadge from "../../components/ui/StatusBadge";

const Stat = ({ icon: Icon, label, value, hint, to }) => {
  const body = (
    <div className="h-full border border-sand bg-white p-5 transition hover:border-ink">
      <div className="flex items-center justify-between text-ink-muted"><span className="text-[11px] uppercase tracking-wide2">{label}</span><Icon size={18} className="text-gold-dark" /></div>
      <p className="mt-3 font-display text-4xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

export default function Dashboard() {
  useDocumentTitle("Admin");
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    api.get("/admin/stats").then((r) => live && setStats(r.data)).catch((e) => live && setError(errorMessage(e)));
    return () => { live = false; };
  }, []);

  if (error) return <p className="text-wine">{error}</p>;
  if (!stats) return <div className="grid min-h-[40vh] place-items-center"><Spinner className="h-7 w-7" /></div>;

  const max = Math.max(1, ...stats.series.map((d) => d.revenue));

  return (
    <div>
      <h1 className="font-display text-5xl">Overview</h1>
      <p className="mt-2 text-sm text-ink-muted">How the business is performing.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat icon={LuDollarSign} label="Revenue" value={money(Math.round(stats.revenue))} hint={`Avg. order ${money(Math.round(stats.averageOrder))}`} />
        <Stat icon={LuShoppingCart} label="Orders" value={stats.orders} hint={`${stats.byStatus.paid || 0} awaiting fulfilment`} to="/admin/orders" />
        <Stat icon={LuPackage} label="Products" value={stats.products} hint={`${stats.outOfStock} out of stock`} to="/admin/products" />
        <Stat icon={LuUsers} label="Customers" value={stats.customers} hint={`${stats.subscribers} newsletter subscribers`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-sand bg-white p-6">
          <h2 className="font-display text-2xl">Revenue · last 14 days</h2>
          <div className="mt-8 flex h-48 items-end gap-1.5 sm:gap-2.5">
            {stats.series.map((d, i) => (
              <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${formatDate(d.date)}: ${money(d.revenue)} (${d.orders} orders)`}>
                <m.div initial={{ height: 0 }} animate={{ height: `${Math.max((d.revenue / max) * 100, d.revenue ? 4 : 1.5)}%` }} transition={{ duration: 0.7, delay: i * 0.03 }} className={d.revenue ? "bg-gold group-hover:bg-gold-dark" : "bg-sand"} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wide2 text-ink-muted"><span>{formatDate(stats.series[0].date)}</span><span>Today</span></div>
        </section>

        <section className="border border-sand bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl"><LuTriangleAlert size={18} className="text-gold-dark" /> Low stock</h2>
          {stats.lowStock.length === 0 ? <p className="mt-6 text-sm text-ink-muted">Everything is well stocked.</p> : (
            <ul className="mt-5 divide-y divide-sand">
              {stats.lowStock.map((p) => (
                <li key={p._id}><Link to={`/admin/products/${p._id}/edit`} className="flex items-center gap-3 py-3">
                  <span className="card-surface h-12 w-12 shrink-0"><SmartImage src={productThumb(p)} alt="" blend className="h-full w-full object-contain p-1" /></span>
                  <span className="min-w-0 flex-1 truncate text-sm">{p.name}</span><span className="text-sm font-medium text-wine">{p.countInStock} left</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="border border-sand bg-white p-6">
          <div className="flex items-center justify-between"><h2 className="font-display text-2xl">Recent orders</h2><Link to="/admin/orders" className="link-underline text-xs uppercase tracking-wide2">All orders</Link></div>
          {stats.recent.length === 0 ? <p className="mt-6 text-sm text-ink-muted">No orders yet.</p> : (
            <ul className="mt-4 divide-y divide-sand text-sm">
              {stats.recent.map((o) => <li key={o.id} className="flex items-center justify-between gap-3 py-3"><span className="min-w-0"><span className="font-medium">#{o.number}</span><span className="block truncate text-xs text-ink-muted">{o.email} · {formatDate(o.createdAt)}</span></span><span className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="w-20 text-right">{money(o.total)}</span></span></li>)}
            </ul>
          )}
        </section>

        <section className="border border-sand bg-white p-6">
          <div className="flex items-center justify-between"><h2 className="font-display text-2xl">Best sellers</h2>{stats.unreadMessages > 0 && <Link to="/admin/inbox" className="flex items-center gap-1.5 bg-gold/20 px-2.5 py-1 text-xs text-gold-dark"><LuInbox size={13} /> {stats.unreadMessages} unread</Link>}</div>
          {stats.top.length === 0 ? <p className="mt-6 text-sm text-ink-muted">Sales data will appear here.</p> : (
            <ul className="mt-4 divide-y divide-sand">
              {stats.top.map((t, i) => <li key={t._id} className="flex items-center gap-4 py-3"><span className="w-5 font-display text-2xl text-gold-dark">{i + 1}</span><span className="min-w-0 flex-1 truncate text-sm">{t.name}</span><span className="text-right text-sm"><span className="block">{t.units} sold</span><span className="text-xs text-ink-muted">{money(Math.round(t.revenue))}</span></span></li>)}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
