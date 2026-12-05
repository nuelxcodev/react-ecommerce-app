import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { LuArrowRight, LuChevronLeft, LuChevronRight, LuHeadphones, LuLock, LuShieldCheck, LuTruck, LuBadgeCheck } from "react-icons/lu";
import { useCatalog, useShopConfig } from "../context/Data";
import { useDocumentTitle } from "../hooks";
import { categoryIcon } from "../lib/categories";
import { discountPercent, money } from "../lib/format";
import { productImage, productThumb } from "../lib/images";
import { site } from "../config/site";
import ProductCard from "../components/shop/ProductCard";
import RecentlyViewed from "../components/shop/RecentlyViewed";
import Newsletter from "../components/shop/Newsletter";
import Reveal from "../components/ui/Reveal";
import SmartImage from "../components/ui/SmartImage";
import { ProductGridSkeleton, Skeleton } from "../components/ui/Skeleton";

const ease = [0.22, 1, 0.36, 1];

function SectionHead({ eyebrow, title, to, cta = "View all", children }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">{eyebrow}</p><h2 className="section-title mt-2">{title}</h2></div>
      <div className="flex items-center gap-3">
        {children}
        {to && <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark transition hover:gap-2.5">{cta} <LuArrowRight size={16} /></Link>}
      </div>
    </Reveal>
  );
}

function ArrowBtn({ dir, onClick, className = "" }) {
  const Icon = dir === "left" ? LuChevronLeft : LuChevronRight;
  return (
    <button type="button" onClick={onClick} aria-label={dir === "left" ? "Previous" : "Next"} className={`grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-soft ring-1 ring-sand/70 transition hover:bg-gold hover:text-white ${className}`}>
      <Icon size={20} />
    </button>
  );
}

/* ---------------------------------------------------------------- hero */
function Hero({ picks, loading }) {
  const { freeThreshold } = useShopConfig();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = picks.length;
  const go = useCallback((d) => setI((v) => (v + d + Math.max(n, 1)) % Math.max(n, 1)), [n]);

  useEffect(() => {
    if (n < 2 || paused) return undefined;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [n, paused, go]);

  const p = picks[i];

  return (
    <section className="container-x pt-5 md:pt-8" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#fff3e8] via-bone to-[#ffe7d2] md:rounded-[2.5rem]">
        {/* brand shapes */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-gold md:h-[34rem] md:w-[34rem]" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-[18%] hidden h-80 w-80 rounded-full bg-navy-light md:block" aria-hidden="true" />
        <div className="pointer-events-none absolute right-[8%] top-[12%] hidden h-24 w-24 rounded-full border-[10px] border-white/30 lg:block" aria-hidden="true" />

        <div className="relative grid items-center gap-6 px-6 py-10 sm:px-10 md:min-h-[460px] md:grid-cols-2 md:py-14 lg:min-h-[520px] lg:px-16">
          <div className="max-w-xl">
            <m.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold shadow-soft">
              <span className="h-2 w-2 rounded-full bg-gold" /> New collection
            </m.span>
            <m.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.08, ease }} className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-[3.6rem]">
              Style and tech
              <span className="block text-gold">that go with you</span>
              everywhere.
            </m.h1>
            <m.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted">
              Discover fashion, timepieces, footwear and gadgets from brands you trust — authentic, well priced and delivered fast.
            </m.p>
            <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.32, ease }} className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/shop" className="btn btn-primary">Discover the collection <LuArrowRight size={16} /></Link>
              <Link to="/shop?sort=newest" className="btn btn-outline">New arrivals</Link>
            </m.div>
            <m.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[13px] font-medium text-ink/80">
              <li className="flex items-center gap-2"><LuTruck size={18} className="text-gold-dark" /> {freeThreshold > 0 ? `Free over ${money(freeThreshold)}` : "Fast delivery"}</li>
              <li className="flex items-center gap-2"><LuShieldCheck size={18} className="text-gold-dark" /> Secure payment</li>
              <li className="flex items-center gap-2"><LuHeadphones size={18} className="text-gold-dark" /> 24/7 support</li>
            </m.ul>
          </div>

          {/* product stage */}
          <div className="relative mx-auto aspect-square w-full max-w-[340px] md:max-w-[460px]">
            <AnimatePresence mode="wait">
              {loading || !p ? (
                <m.div key="sk" className="h-full w-full" exit={{ opacity: 0 }}><Skeleton className="h-full w-full rounded-full !bg-white/40" /></m.div>
              ) : (
                <m.div key={p._id} initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.6, ease }} className="relative h-full w-full">
                  <Link to={`/product/${p._id}`} className="block h-full w-full" aria-label={p.name}>
                    <SmartImage eager src={productImage(p)} alt={p.name} className="h-full w-full animate-float object-contain drop-shadow-[0_30px_40px_rgba(16,29,56,0.35)]" />
                  </Link>
                  <Link to={`/product/${p._id}`} className="absolute -bottom-2 left-0 max-w-[70%] rounded-2xl bg-white px-4 py-3 shadow-lift transition hover:-translate-y-0.5">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-sm font-bold text-gold-dark">{money(p.price)}</p>
                  </Link>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {n > 1 && (
          <>
            <ArrowBtn dir="left" onClick={() => go(-1)} className="absolute left-3 top-1/2 hidden -translate-y-1/2 md:grid" />
            <ArrowBtn dir="right" onClick={() => go(1)} className="absolute right-3 top-1/2 hidden -translate-y-1/2 md:grid" />
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2" role="tablist" aria-label="Featured products">
              {picks.map((x, idx) => (
                <button key={x._id} role="tab" aria-selected={idx === i} aria-label={`Show ${x.name}`} onClick={() => setI(idx)} className={`h-2 rounded-full transition-all duration-500 ${idx === i ? "w-7 bg-gold" : "w-2 bg-ink/25 hover:bg-ink/40"}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- categories */
function Categories({ categories, loading }) {
  return (
    <section className="container-x pt-16 md:pt-20">
      <SectionHead eyebrow="Our categories" title="Explore our worlds" to="/shop" cta="View all categories" />
      <div className="scrollbar-none -mx-5 mt-8 flex gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:grid-cols-6 md:gap-4">
        {loading
          ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-40 w-32 shrink-0 rounded-2xl md:h-48 md:w-auto" />)
          : categories.slice(0, 6).map((c, i) => {
              const Icon = categoryIcon(c.name);
              return (
                <Reveal key={c.name} delay={i * 0.05} className="w-32 shrink-0 md:w-auto">
                  <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="group block rounded-3xl bg-white p-2.5 text-center shadow-card ring-1 ring-sand/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-b from-bone to-bone-deep/70">
                      <SmartImage blend src={productThumb(c.cover)} alt="" className="absolute inset-0 h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-110" />
                    </div>
                    <p className="mt-3 flex items-center justify-center gap-1.5 truncate px-1 text-sm font-bold"><Icon size={15} className="text-gold-dark" />{c.name}</p>
                    <p className="mb-1 text-xs text-ink-muted">{c.count} {c.count === 1 ? "product" : "products"}</p>
                  </Link>
                </Reveal>
              );
            })}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- best sellers */
function BestSellers({ products, loading }) {
  const rail = useRef(null);
  const scroll = (d) => rail.current?.scrollBy({ left: d * (rail.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section className="container-x pt-16 md:pt-24">
      <SectionHead eyebrow="Top products" title="Best sellers">
        <div className="hidden gap-2 sm:flex"><ArrowBtn dir="left" onClick={() => scroll(-1)} /><ArrowBtn dir="right" onClick={() => scroll(1)} /></div>
      </SectionHead>
      <div ref={rail} className="scrollbar-none -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 md:mx-0 md:px-0">
        {loading
          ? Array.from({ length: 4 }, (_, i) => <div key={i} className="w-[70%] shrink-0 sm:w-[44%] lg:w-[calc(25%-12px)]"><Skeleton className="aspect-[3/4] rounded-3xl" /></div>)
          : products.map((p) => (
              <div key={p._id} className="w-[70%] shrink-0 snap-start sm:w-[44%] lg:w-[calc(25%-12px)]"><ProductCard product={p} /></div>
            ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- promo banner */
function Promo({ product, maxOff }) {
  if (!product) return null;
  return (
    <section className="container-x pt-8 md:pt-12">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white md:rounded-[2.5rem]">
          <div className="pointer-events-none absolute -right-20 -top-10 h-[130%] w-[60%] rounded-l-[100%] bg-gold" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-navy-light/70" aria-hidden="true" />
          <div className="relative grid items-center gap-6 px-6 py-10 sm:px-10 md:grid-cols-2 md:px-14 md:py-14">
            <div>
              <span className="inline-flex rounded-full border border-white/40 px-3.5 py-1 text-xs font-bold">{maxOff > 0 ? "Special offer" : "Editor's pick"}</span>
              <h2 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">
                {maxOff > 0 ? <>Up to <span className="text-gold-light">−{maxOff}%</span><span className="block text-2xl font-bold md:text-3xl">on selected products</span></> : <>{product.name}</>}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                {maxOff > 0 ? "Get equipped with the best brands and enjoy our limited-time offers." : product.description}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={maxOff > 0 ? "/shop?sort=discount" : `/product/${product._id}`} className="btn btn-primary">{maxOff > 0 ? "See the offers" : "Discover"} <LuArrowRight size={16} /></Link>
              </div>
            </div>
            <Link to={`/product/${product._id}`} className="group relative mx-auto block aspect-[4/3] w-full max-w-md" aria-label={product.name}>
              <SmartImage src={productImage(product)} alt={product.name} className="h-full w-full object-contain drop-shadow-[0_28px_36px_rgba(0,0,0,0.4)] transition-transform duration-700 group-hover:scale-105" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------ trust strip */
const standards = [
  [LuBadgeCheck, "Original products", "Authenticity guaranteed"],
  [LuTruck, "Fast delivery", "Insured, tracked shipping"],
  [LuLock, "Secure payment", "Encrypted checkout via Stripe"],
  [LuHeadphones, "Customer support", "Always here to listen"],
];

function Standard() {
  return (
    <section className="container-x pt-8 md:pt-12">
      <div className="grid gap-px overflow-hidden rounded-3xl bg-sand/70 sm:grid-cols-2 lg:grid-cols-4">
        {standards.map(([Icon, title, text], i) => (
          <Reveal key={title} delay={i * 0.06} className="flex items-center gap-4 bg-bone px-6 py-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold-dark"><Icon size={24} /></span>
            <div><h3 className="text-sm font-bold">{title}</h3><p className="text-xs text-ink-muted">{text}</p></div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function About({ stats }) {
  return (
    <section id="about" className="container-x scroll-mt-24 pt-20 md:pt-28">
      <div className="grid gap-10 rounded-[2rem] bg-bone p-8 md:p-14 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <p className="eyebrow">About {site.name}</p>
          <h2 className="section-title mt-3">Shopping that feels effortless.</h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-muted">Nuelmart was founded on a simple belief: the things you use every day should be chosen with care. We bring together fashion, timepieces, footwear and technology from brands we trust — then deliver them quickly and safely.</p>
          <Link to="/contact" className="btn btn-primary mt-8">Talk to our team</Link>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-3 gap-3">
          {stats.map(([n, label]) => (
            <div key={label} className="rounded-3xl bg-white px-3 py-8 text-center shadow-card"><p className="font-display text-4xl font-extrabold text-gold md:text-5xl">{n}</p><p className="mt-1 text-xs font-semibold text-ink-muted">{label}</p></div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  useDocumentTitle("");
  const { data, isloading, error, refetch, categories, brands } = useCatalog();
  const products = data.products;

  const { picks, spotlight, arrivals, bestSellers, maxOff } = useMemo(() => {
    const inStock = products.filter((p) => p.countInStock > 0);
    const byRating = [...inStock].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const featured = inStock.filter((p) => p.featured);
    const pool = [...featured, ...byRating.filter((p) => !p.featured)];
    const top = pool.slice(0, 3);
    return {
      picks: top,
      spotlight: featured[0] || [...inStock].sort((a, b) => b.price - a.price)[0],
      arrivals: products.slice(0, 8),
      bestSellers: byRating.slice(0, 8),
      maxOff: products.reduce((mx, p) => Math.max(mx, discountPercent(p) || 0), 0),
    };
  }, [products]);

  const loading = isloading && products.length === 0;

  return (
    <>
      <Hero picks={picks} loading={loading} />
      <Categories categories={categories} loading={loading} />
      <BestSellers products={bestSellers} loading={loading} />
      <Promo product={spotlight} maxOff={maxOff} />
      <Standard />

      <section className="container-x pt-16 md:pt-24">
        <SectionHead eyebrow="Just landed" title="New arrivals" to="/shop?sort=newest" cta="Shop new in" />
        <div className="mt-8">
          {loading ? <ProductGridSkeleton /> : error && !products.length ? (
            <div className="py-16 text-center"><p className="text-ink-muted">We couldn't load the collection.</p><button onClick={refetch} className="btn btn-outline btn-sm mt-5">Try again</button></div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {arrivals.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 0.06}><ProductCard product={p} /></Reveal>)}
            </div>
          )}
        </div>
      </section>

      <RecentlyViewed />
      <About stats={[[products.length || "—", "Products"], [categories.length || "—", "Categories"], [brands.length || "—", "Brands"]]} />
      <Newsletter />
    </>
  );
}
