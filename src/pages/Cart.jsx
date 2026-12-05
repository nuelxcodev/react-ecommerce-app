import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { LuArrowLeft, LuLock, LuShoppingBag, LuTrash2 } from "react-icons/lu";
import { useShopConfig } from "../context/Data";
import { useCart } from "../context/Store";
import { useDocumentTitle } from "../hooks";
import { money, shippingFor } from "../lib/format";
import { productThumb } from "../lib/images";
import EmptyState from "../components/ui/EmptyState";
import QuantityStepper from "../components/ui/QuantityStepper";
import SmartImage from "../components/ui/SmartImage";
import FreeShippingBar from "../components/shop/FreeShippingBar";

export default function Cart() {
  useDocumentTitle("Shopping bag");
  const navigate = useNavigate();
  const shop = useShopConfig();
  const { items, count, subtotal, setQty, remove, clear } = useCart();
  const shipping = shippingFor(subtotal, shop);

  if (items.length === 0) return <EmptyState icon={LuShoppingBag} title="Your bag is empty" text="Pieces you add will appear here, ready for checkout." cta="Explore the collection" />;

  return (
    <div className="container-x py-12 md:py-16">
      <div className="flex items-end justify-between border-b border-sand pb-6">
        <h1 className="font-display text-5xl md:text-6xl">Shopping bag</h1>
        <p className="text-sm text-ink-muted">{count} {count === 1 ? "item" : "items"}</p>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div>
          <FreeShippingBar subtotal={subtotal} className="mb-6 border border-sand bg-bone/50 p-5" />
          <ul className="divide-y divide-sand">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <m.li key={item._id} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="flex gap-5 overflow-hidden py-7 sm:gap-8">
                  <Link to={`/product/${item._id}`} className="card-surface h-36 w-28 shrink-0 sm:h-44 sm:w-36"><SmartImage src={productThumb(item)} alt={item.name} blend className="h-full w-full object-contain p-3" /></Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10.5px] uppercase tracking-wide2 text-ink-muted">{item.brand}</p>
                        <Link to={`/product/${item._id}`} className="block font-display text-2xl leading-tight hover:text-gold-dark">{item.name}</Link>
                        <p className="mt-1 text-sm text-ink-muted">{money(item.price)} each</p>
                      </div>
                      <p className="font-display text-2xl">{money(item.price * item.quantity)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <QuantityStepper size="sm" value={item.quantity} max={item.countInStock} onChange={(q) => setQty(item._id, q)} />
                      <button onClick={() => remove(item)} className="inline-flex items-center gap-2 text-xs uppercase tracking-wide2 text-ink-muted transition hover:text-wine"><LuTrash2 size={15} /> Remove</button>
                    </div>
                  </div>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-6 flex items-center justify-between">
            <Link to="/shop" className="link-underline inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-wide2"><LuArrowLeft size={15} /> Continue shopping</Link>
            <button onClick={clear} className="text-xs uppercase tracking-wide2 text-ink-muted transition hover:text-wine">Clear bag</button>
          </div>
        </div>

        <aside className="h-fit bg-bone p-7 lg:sticky lg:top-28">
          <h2 className="font-display text-3xl">Order summary</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-ink-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-muted">Shipping</dt><dd>{shipping ? money(shipping) : "Complimentary"}</dd></div>
            <div className="flex items-baseline justify-between border-t border-sand pt-4"><dt className="text-[11px] uppercase tracking-wide2">Total</dt><dd className="font-display text-3xl">{money(subtotal + shipping)}</dd></div>
          </dl>
          <button onClick={() => navigate("/shipping")} className="btn btn-primary mt-7 w-full"><LuLock size={15} /> Secure checkout</button>
          <p className="mt-4 text-center text-xs text-ink-muted">Taxes and final totals are confirmed at payment.</p>
        </aside>
      </div>
    </div>
  );
}
