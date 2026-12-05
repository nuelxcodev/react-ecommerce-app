import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuPackage } from "react-icons/lu";
import { useAuth } from "../context/Auth";
import { useDocumentTitle } from "../hooks";
import { api } from "../lib/api";
import { formatDate, money } from "../lib/format";
import { productThumb } from "../lib/images";
import EmptyState from "../components/ui/EmptyState";
import SmartImage from "../components/ui/SmartImage";
import { Skeleton } from "../components/ui/Skeleton";
import StatusBadge from "../components/ui/StatusBadge";

export default function Account() {
  useDocumentTitle("My orders");
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    api.get("/orders/mine").then((r) => live && setOrders(r.data)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);

  return (
    <div className="container-x py-12 md:py-16">
      <p className="eyebrow">My account</p>
      <h1 className="mt-3 font-display text-5xl md:text-6xl">Hello{user?.username ? `, ${user.username}` : ""}</h1>
      <p className="mt-2 text-sm text-ink-muted">{user?.email}</p>

      <h2 className="mt-14 border-b border-sand pb-4 font-display text-3xl">Order history</h2>
      {failed ? <p className="py-10 text-ink-muted">We couldn't load your orders. Please try again later.</p>
        : orders === null ? <div className="mt-8 space-y-4">{[0, 1].map((i) => <Skeleton key={i} className="h-36" />)}</div>
        : orders.length === 0 ? <EmptyState icon={LuPackage} title="No orders yet" text="When you place an order it will appear here." cta="Start shopping" />
        : (
          <ul className="mt-8 space-y-6">
            {orders.map((o) => (
              <li key={o.id} className="border border-sand p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4 text-sm">
                  <div><p className="eyebrow">Order #{o.number}</p><p className="mt-1 text-ink-muted">{formatDate(o.createdAt)}</p></div>
                  <div className="flex items-center gap-5"><StatusBadge status={o.status} /><span className="font-display text-2xl">{money(o.total)}</span></div>
                </div>
                <ul className="mt-5 flex flex-wrap gap-4">
                  {o.items.map((i) => (
                    <li key={i.product}><Link to={`/product/${i.product}`} className="flex items-center gap-3">
                      <span className="card-surface h-16 w-14"><SmartImage src={productThumb(i)} alt="" blend className="h-full w-full object-contain p-1" /></span>
                      <span className="text-sm"><span className="block max-w-[180px] truncate font-display text-lg">{i.name}</span><span className="text-ink-muted">Qty {i.quantity}</span></span>
                    </Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
