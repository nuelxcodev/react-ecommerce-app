import { Fragment, useCallback, useEffect, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import { toast } from "react-toastify";
import { useDocumentTitle } from "../../hooks";
import { api, errorMessage } from "../../lib/api";
import { formatDate, money } from "../../lib/format";
import Spinner from "../../components/ui/Spinner";
import StatusBadge from "../../components/ui/StatusBadge";

const STATUSES = ["paid", "processing", "shipped", "delivered", "cancelled"];

export default function Orders() {
  useDocumentTitle("Orders · Admin");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try { setRes((await api.get("/admin/orders", { params: { status: filter || undefined, page } })).data); } catch (e) { setError(errorMessage(e)); }
  }, [filter, page]);
  useEffect(() => { setRes(null); load(); }, [load]);

  const setStatus = async (order, status) => {
    const prev = res.orders;
    setRes({ ...res, orders: res.orders.map((o) => (o.id === order.id ? { ...o, status } : o)) }); // optimistic
    try { await api.patch(`/admin/orders/${order.id}/status`, { status }); toast.success(`Order #${order.number} → ${status}`, { className: "nm-toast" }); }
    catch (e) { setRes((r) => ({ ...r, orders: prev })); toast.error(errorMessage(e), { className: "nm-toast" }); }
  };

  return (
    <div>
      <h1 className="font-display text-5xl">Orders</h1>
      <div className="mt-8 flex flex-wrap gap-2">
        {["", ...STATUSES].map((s) => <button key={s || "all"} onClick={() => { setFilter(s); setPage(1); }} className={`px-4 py-2 text-[11px] font-medium uppercase tracking-wide2 transition ${filter === s ? "bg-ink text-ivory" : "border border-sand bg-white hover:border-ink"}`}>{s || "All"}</button>)}
      </div>

      {error ? <p className="mt-8 text-wine">{error}</p> : !res ? <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div> : (
        <>
          <div className="mt-6 overflow-x-auto border border-sand bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-sand text-[11px] uppercase tracking-wide2 text-ink-muted"><tr><th className="p-4 font-medium">Order</th><th className="p-4 font-medium">Customer</th><th className="p-4 font-medium">Date</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Status</th><th className="p-4" /></tr></thead>
              <tbody>
                {res.orders.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-ink-muted">No orders found.</td></tr>}
                {res.orders.map((o) => (
                  <Fragment key={o.id}>
                    <tr className="border-t border-sand">
                      <td className="p-4 font-medium">#{o.number}</td><td className="p-4 text-ink-muted">{o.email}</td><td className="p-4 text-ink-muted">{formatDate(o.createdAt)}</td><td className="p-4">{money(o.total)}</td>
                      <td className="p-4"><div className="flex items-center gap-3"><StatusBadge status={o.status} />
                        <select aria-label={`Change status of order ${o.number}`} value={o.status} onChange={(e) => setStatus(o, e.target.value)} className="border border-sand bg-white px-2 py-1 text-xs">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div></td>
                      <td className="p-4 text-right"><button aria-expanded={open === o.id} aria-label="Toggle details" onClick={() => setOpen(open === o.id ? null : o.id)} className="p-2"><LuChevronDown size={18} className={`transition-transform ${open === o.id ? "rotate-180" : ""}`} /></button></td>
                    </tr>
                    {open === o.id && (
                      <tr className="bg-bone/50"><td colSpan={6} className="p-6"><div className="grid gap-8 md:grid-cols-2">
                        <div><p className="eyebrow">Items</p><ul className="mt-3 space-y-1.5">{o.items.map((i) => <li key={i.product} className="flex justify-between gap-4"><span>{i.name} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span></li>)}<li className="flex justify-between border-t border-sand pt-2 text-ink-muted"><span>Shipping</span><span>{o.shippingFee ? money(o.shippingFee) : "Free"}</span></li></ul></div>
                        <div><p className="eyebrow">Ship to</p><address className="mt-3 not-italic leading-relaxed">{o.shippingAddress?.firstName} {o.shippingAddress?.lastName}<br />{o.shippingAddress?.address}<br />{o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.zipCode}<br />{o.shippingAddress?.country}<br /><a className="underline" href={`tel:${o.shippingAddress?.phone}`}>{o.shippingAddress?.phone}</a></address></div>
                      </div></td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {res.pages > 1 && <div className="mt-6 flex items-center justify-center gap-5 text-sm"><button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span className="text-ink-muted">Page {res.page} of {res.pages}</span><button className="btn btn-outline btn-sm" disabled={page >= res.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
        </>
      )}
    </div>
  );
}
