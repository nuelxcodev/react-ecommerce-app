import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { LuCheck, LuChevronRight, LuRotateCcw, LuShare2, LuShieldCheck, LuShoppingBag, LuTruck, LuSearch } from "react-icons/lu";
import { BsDeviceSsd } from "react-icons/bs";
import { GiProcessor, GiRam } from "react-icons/gi";
import { toast } from "react-toastify";
import { useCatalog, useShopConfig } from "../context/Data";
import { useCart, useRecentlyViewed } from "../context/Store";
import { useUI } from "../context/UI";
import { useDocumentTitle, useInView } from "../hooks";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { productGallery } from "../lib/images";
import { sameCategory } from "../lib/search";
import { site } from "../config/site";
import { AccordionItem } from "../components/ui/Accordion";
import EmptyState from "../components/ui/EmptyState";
import Price from "../components/ui/Price";
import QuantityStepper from "../components/ui/QuantityStepper";
import SmartImage from "../components/ui/SmartImage";
import { Skeleton } from "../components/ui/Skeleton";
import Stars from "../components/ui/Stars";
import ProductCard from "../components/shop/ProductCard";
import RecentlyViewed from "../components/shop/RecentlyViewed";
import WishlistButton from "../components/shop/WishlistButton";
import Reveal from "../components/ui/Reveal";

const SPECS = [
  ["Color", "color"], ["Material", "material"], ["Capacity", "capacity"], ["Screen size", "screenSize"],
  ["Processor", "processor"], ["Memory", "RAM"], ["Storage", "storage"], ["Battery life", "batteryLife"], ["Water resistance", "waterResistance"],
];
const text = (v) => (v && typeof v === "object" ? Object.values(v).join(" / ") : String(v ?? "").trim());

function Gallery({ images, name }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null);
  useEffect(() => setActive(0), [images[0]]);
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <div className="flex gap-3 md:w-20 md:flex-col">
          {images.map((src, i) => (
            <button key={src} onClick={() => setActive(i)} aria-label={`View image ${i + 1}`} aria-current={i === active} className={`card-surface h-20 w-20 shrink-0 border transition ${i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <SmartImage src={src} alt="" blend className="h-full w-full object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
      <div
        className="card-surface relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div key={images[active]} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <SmartImage eager blend src={images[active]} alt={name} className="h-full w-full object-contain p-8 transition-transform duration-200 md:p-12" style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { data, isloading } = useCatalog();
  const shop = useShopConfig();
  const { add } = useCart();
  const { setCartOpen } = useUI();
  const { push } = useRecentlyViewed();

  const fromCatalog = data.products.find((p) => p._id === id);
  const [fetched, setFetched] = useState(null);
  const [missing, setMissing] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [ctaRef, ctaVisible] = useInView();

  // Not in the catalogue cache (e.g. just created by an admin)? Ask the API directly.
  useEffect(() => {
    setFetched(null); setMissing(false); setQuantity(1);
    if (fromCatalog || isloading) return;
    let live = true;
    api.get(`/products/${id}`).then((r) => live && setFetched(r.data)).catch(() => live && setMissing(true));
    return () => { live = false; };
  }, [id, isloading, !!fromCatalog]); // eslint-disable-line react-hooks/exhaustive-deps

  const product = fromCatalog || fetched;
  useDocumentTitle(product?.name);
  useEffect(() => { if (product?._id) push(product._id); }, [product?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => {
    if (!product) return [];
    const same = data.products.filter((p) => p._id !== product._id && sameCategory(p.category, product.category));
    const rest = data.products.filter((p) => p._id !== product._id && !same.includes(p));
    return [...same, ...rest].slice(0, 4);
  }, [data.products, product]);

  if (!product) {
    if (missing) return <EmptyState icon={LuSearch} title="This piece isn't available" text="It may have been removed or sold out." cta="Back to the collection" />;
    return (
      <div className="container-x grid gap-12 py-12 md:grid-cols-2"><Skeleton className="aspect-[4/5]" /><div className="space-y-4 pt-6"><Skeleton className="h-3 w-24" /><Skeleton className="h-12 w-4/5" /><Skeleton className="h-6 w-28" /><Skeleton className="h-24 w-full" /></div></div>
    );
  }

  const soldOut = product.countInStock < 1;
  const low = !soldOut && product.countInStock <= 5;
  const images = productGallery(product);
  const specs = SPECS.map(([label, key]) => [label, text(product[key])]).filter(([, v]) => v);
  const gadget = product.processor && product.RAM && product.storage;

  const addToBag = () => {
    const res = add(product, quantity);
    if (!res.ok) return toast.error("This piece is currently unavailable.", { className: "nm-toast" });
    if (res.capped) toast.info(`Only ${product.countInStock} available — your bag has been updated.`, { className: "nm-toast" });
    setCartOpen(true);
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else { await navigator.clipboard.writeText(url); toast("Link copied", { className: "nm-toast" }); }
    } catch { /* cancelled */ }
  };

  return (
    <>
      <div className="container-x pt-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
          <Link to="/" className="hover:text-ink">Home</Link><LuChevronRight size={12} />
          <Link to="/shop" className="hover:text-ink">Shop</Link><LuChevronRight size={12} />
          <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-ink">{product.category}</Link><LuChevronRight size={12} />
          <span className="truncate text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="container-x grid gap-10 py-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-12">
        <Gallery images={images} name={product.name} />

        <div className="lg:pt-4">
          <p className="eyebrow">{product.brand}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"><Price product={product} size="lg" /><Stars rating={product.rating} count={product.numReview} /></div>

          <p className="mt-6 text-[15px] leading-relaxed text-ink-muted">{product.description}</p>

          {gadget && (
            <ul className="mt-7 grid grid-cols-3 gap-px bg-sand text-center">
              {[[GiProcessor, product.processor], [GiRam, product.RAM], [BsDeviceSsd, text(product.storage)]].map(([Icon, v], i) => (
                <li key={i} className="bg-ivory px-2 py-4"><Icon size={26} className="mx-auto text-gold-dark" /><p className="mt-2 text-xs">{v}</p></li>
              ))}
            </ul>
          )}

          {product.color && (
            <p className="mt-7 flex items-center gap-3 text-sm"><span className="text-[11px] uppercase tracking-wide2 text-ink-muted">Colour</span><span className="h-5 w-5 rounded-full border border-ink/20" style={{ backgroundColor: product.color }} />{product.color}</p>
          )}

          <p className={`mt-7 flex items-center gap-2 text-sm ${soldOut ? "text-wine" : low ? "text-gold-dark" : "text-ink-muted"}`}>
            <span className={`h-2 w-2 rounded-full ${soldOut ? "bg-wine" : low ? "bg-gold" : "bg-emerald-600"}`} />
            {soldOut ? "Currently unavailable" : low ? `Only ${product.countInStock} left — order soon` : "In stock"}
          </p>

          <div ref={ctaRef} className="mt-6 flex flex-wrap items-center gap-3">
            {!soldOut && <QuantityStepper value={quantity} onChange={setQuantity} max={product.countInStock} />}
            <button onClick={addToBag} disabled={soldOut} className="btn btn-primary h-12 flex-1 basis-48"><LuShoppingBag size={17} /> {soldOut ? "Sold out" : "Add to bag"}</button>
            <WishlistButton product={product} className="!h-12 !w-12 border border-ink/25 !bg-transparent" />
            <button onClick={share} aria-label="Share" className="grid h-12 w-12 place-items-center border border-ink/25 transition hover:bg-bone"><LuShare2 size={17} /></button>
          </div>

          <ul className="mt-8 grid gap-3 border-y border-sand py-6 text-[13px] sm:grid-cols-3">
            <li className="flex items-center gap-2.5"><LuShieldCheck size={18} className="text-gold-dark" /> Authentic guaranteed</li>
            <li className="flex items-center gap-2.5"><LuTruck size={18} className="text-gold-dark" /> {shop.freeThreshold ? `Free over ${money(shop.freeThreshold)}` : "Insured delivery"}</li>
            <li className="flex items-center gap-2.5"><LuRotateCcw size={18} className="text-gold-dark" /> {site.returnDays}-day returns</li>
          </ul>

          <div className="mt-2">
            {product.keyFeatures?.length > 0 && (
              <AccordionItem title="Highlights" defaultOpen>
                <ul className="space-y-2.5">{product.keyFeatures.map((f, i) => <li key={i} className="flex gap-3"><LuCheck size={16} className="mt-0.5 shrink-0 text-gold-dark" />{f}</li>)}</ul>
              </AccordionItem>
            )}
            {specs.length > 0 && (
              <AccordionItem title="Specifications" defaultOpen={!product.keyFeatures?.length}>
                <dl className="divide-y divide-sand">{specs.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2.5"><dt>{k}</dt><dd className="text-right text-ink">{v}</dd></div>)}</dl>
              </AccordionItem>
            )}
            <AccordionItem title="Shipping & returns">
              <p>Orders are carefully packed and fully insured. {shop.freeThreshold ? `Shipping is complimentary above ${money(shop.freeThreshold)}; otherwise a flat ${money(shop.flatFee)} applies.` : ""} If it isn't right, return it within {site.returnDays} days.</p>
            </AccordionItem>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x mt-12">
          <Reveal><p className="eyebrow">You may also love</p><h2 className="section-title mt-3">Complete the look</h2></Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{related.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </section>
      )}
      <RecentlyViewed exclude={product._id} />

      {/* sticky add-to-bag on mobile once the main button scrolls away */}
      <AnimatePresence>
        {!ctaVisible && !soldOut && (
          <m.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ duration: 0.3 }} className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-sand bg-ivory/95 px-5 pt-3 backdrop-blur lg:hidden">
            <div className="min-w-0 flex-1"><p className="truncate font-display text-lg leading-tight">{product.name}</p><p className="text-sm">{money(product.price)}</p></div>
            <button onClick={addToBag} className="btn btn-primary btn-sm">Add to bag</button>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
