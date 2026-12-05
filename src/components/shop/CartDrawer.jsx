import { AnimatePresence, m } from "framer-motion";
import { Link } from "react-router-dom";
import { LuShoppingBag, LuX, LuTrash2 } from "react-icons/lu";
import { useCart } from "../../context/Store";
import { useUI } from "../../context/UI";
import { useKey, useLockBody } from "../../hooks";
import { money } from "../../lib/format";
import { productThumb } from "../../lib/images";
import QuantityStepper from "../ui/QuantityStepper";
import SmartImage from "../ui/SmartImage";
import FreeShippingBar from "./FreeShippingBar";

export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useUI();
  const { items, count, subtotal, setQty, remove } = useCart();
  const close = () => setCartOpen(false);
  useLockBody(cartOpen);
  useKey("Escape", close, cartOpen);

  return (
    <AnimatePresence>
      {cartOpen && (
        <m.div className="fixed inset-0 z-[80]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
          <m.div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <m.aside role="dialog" aria-modal="true" aria-label="Shopping bag" className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-ivory shadow-lift" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <header className="flex items-center justify-between border-b border-sand px-6 py-5">
              <h2 className="font-display text-2xl">Your Bag <span className="text-base text-ink-muted">({count})</span></h2>
              <button onClick={close} aria-label="Close bag" className="grid h-10 w-10 place-items-center transition hover:rotate-90"><LuX size={22} /></button>
            </header>

            {items.length === 0 ? (
              <div className="grid flex-1 place-items-center px-8 text-center">
                <div>
                  <LuShoppingBag size={34} className="mx-auto text-gold" />
                  <p className="mt-5 font-display text-3xl">Your bag is empty</p>
                  <p className="mt-2 text-sm text-ink-muted">Discover pieces worth keeping.</p>
                  <Link to="/shop" onClick={close} className="btn btn-primary mt-8">Explore the collection</Link>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-sand px-6 py-4"><FreeShippingBar subtotal={subtotal} /></div>
                <ul className="flex-1 divide-y divide-sand overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <m.li key={item._id} layout={false} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className="flex gap-4 overflow-hidden py-5">
                        <Link to={`/product/${item._id}`} onClick={close} className="card-surface h-28 w-24 shrink-0">
                          <SmartImage src={productThumb(item)} alt={item.name} blend className="h-full w-full object-contain p-2" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <p className="text-[10px] uppercase tracking-wide2 text-ink-muted">{item.brand}</p>
                          <Link to={`/product/${item._id}`} onClick={close} className="truncate font-display text-lg leading-tight">{item.name}</Link>
                          <p className="mt-0.5 text-sm">{money(item.price)}</p>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <QuantityStepper size="sm" value={item.quantity} max={item.countInStock} onChange={(q) => setQty(item._id, q)} />
                            <button onClick={() => remove(item)} aria-label={`Remove ${item.name}`} className="p-2 text-ink-muted transition hover:text-wine"><LuTrash2 size={17} /></button>
                          </div>
                        </div>
                      </m.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <footer className="safe-bottom border-t border-sand bg-bone/60 px-6 pt-5">
                  <div className="flex items-baseline justify-between"><span className="text-[11px] uppercase tracking-wide2">Subtotal</span><span className="font-display text-2xl">{money(subtotal)}</span></div>
                  <p className="mt-1 text-xs text-ink-muted">Shipping calculated at checkout.</p>
                  <Link to="/shipping" onClick={close} className="btn btn-primary mt-4 w-full">Checkout</Link>
                  <Link to="/cart" onClick={close} className="btn btn-outline mt-2.5 w-full">View bag</Link>
                </footer>
              </>
            )}
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
}
