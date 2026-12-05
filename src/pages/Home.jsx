import { useMemo } from "react";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { LuArrowRight, LuArrowUpRight, LuGem, LuHeadphones, LuLock, LuShieldCheck, LuTruck } from "react-icons/lu";
import { useCatalog, useShopConfig } from "../context/Data";
import { useDocumentTitle } from "../hooks";
import { categoryIcon } from "../lib/categories";
import { money } from "../lib/format";
import { productImage, productThumb } from "../lib/images";
import { site } from "../config/site";
import ProductCard from "../components/shop/ProductCard";
import RecentlyViewed from "../components/shop/RecentlyViewed";
import Newsletter from "../components/shop/Newsletter";
import Reveal from "../components/ui/Reveal";
import SmartImage from "../components/ui/SmartImage";
import { ProductGridSkeleton, Skeleton } from "../components/ui/Skeleton";

const ease = [0.22, 1, 0.36, 1];

function Hero({ picks, loading }) {
  const { freeThreshold } = useShopConfig();
  const [main, a, b] = picks;
  return (
    <section className="relative overflow-hidden">
      <div className="container-x grid items-center gap-12 py-12 lg:min-h-[calc(100svh-110px)] lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-6">
          <m.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="eyebrow">Curated luxury, delivered</m.p>
          <m.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease }} className="mt-5 font-display text-[3.4rem] leading-[0.98] sm:text-7xl xl:text-[5.6rem]">
            The art of <em className="font-normal italic text-gold-dark">refined</em> living.
          </m.h1>
          <m.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease }} className="mt-7 max-w-md text-[15px] leading-relaxed text-ink-muted">
            Timepieces, fashion, footwear and technology — chosen for craft and character, and delivered with white-glove care.
          </m.p>
          <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to="/shop" className="btn btn-primary">Explore the collection <LuArrowRight size={16} /></Link>
            <Link to="/shop?sort=newest" className="link-underline text-[12px] font-medium uppercase tracking-wide2">New arrivals</Link>
          </m.div>
          <m.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }} className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t border-sand pt-6 text-[11px] uppercase leading-snug tracking-wide2 text-ink-muted">
            <li className="flex items-start gap-2"><LuShieldCheck size={16} className="mt-0.5 shrink-0 text-gold-dark" /> Authenticity guaranteed</li>
            <li className="flex items-start gap-2"><LuTruck size={16} className="mt-0.5 shrink-0 text-gold-dark" /> Free over {money(freeThreshold)}</li>
            <li className="flex items-start gap-2"><LuLock size={16} className="mt-0.5 shrink-0 text-gold-dark" /> Secure checkout</li>
          </m.ul>
        </div>

        {/* product stage */}
        <div className="relative mx-auto w-full max-w-[540px] lg:col-span-6">
          <m.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease }} className="relative aspect-[4/5]">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] border border-gold/60" />
            <div className="absolute inset-0 overflow-hidden rounded-t-[999px] bg-bone">
              {loading || !main ? <Skeleton className="h-full w-full !bg-bone-deep" /> : (
                <Link to={`/product/${main._id}`} className="block h-full w-full" aria-label={main.name}>
                  <SmartImage eager blend src={productImage(main)} alt={main.name} className="h-full w-full animate-float object-contain p-[18%] pt-[26%]" />
                </Link>
              )}
            </div>
            {[a, b].map((p, i) => p && (
              <m.div key={p._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.15, duration: 0.8, ease }} className={`absolute hidden w-32 sm:block md:w-36 ${i === 0 ? "-left-6 bottom-[10%]" : "-right-4 bottom-[26%]"}`}>
                <Link to={`/product/${p._id}`} className="block bg-ivory p-2 shadow-lift transition hover:-translate-y-1">
                  <div className="card-surface aspect-square"><SmartImage blend src={productThumb(p)} alt={p.name} className="h-full w-full object-contain p-2" /></div>
                  <p className="mt-2 truncate px-1 font-display text-sm">{p.name}</p>
                  <p className="px-1 pb-1 text-xs text-ink-muted">{money(p.price)}</p>
                </Link>
              </m.div>
            ))}
            <svg viewBox="0 0 120 120" className="absolute -left-4 top-[6%] h-28 w-28 animate-spin-slow" aria-hidden="true">
              <defs><path id="ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
              <circle cx="60" cy="60" r="58" fill="#faf8f4" />
              <text fontSize="9.5" letterSpacing="3.2" fill="#8a6a3a" fontFamily="Jost, sans-serif"><textPath href="#ring">NUELMART • CURATED LUXURY • AUTHENTIC •</textPath></text>
            </svg>
          </m.div>
        </div>
      </div>
    </section>
  );
}

function Marquee({ names }) {
  const words = names.length ? names : ["Timepieces", "Fashion", "Footwear", "Technology"];
  const row = [...words, ...words, ...words, ...words].slice(0, Math.max(words.length * 4, 8));
  return (
    <div className="overflow-hidden bg-ink py-5 text-ivory" aria-hidden="true">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap hover:[animation-play-state:paused]">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-2xl italic">{w}<LuGem size={14} className="text-gold" /></span>
        ))}
      </div>
    </div>
  );
}

function Collections({ categories, loading }) {
  return (
    <section className="container-x py-24">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Collections</p><h2 className="section-title mt-3">Shop by category</h2></div>
        <Link to="/shop" className="link-underline hidden text-[12px] font-medium uppercase tracking-wide2 sm:inline-block">View everything</Link>
      </Reveal>
      <div className="mt-12 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-[4/5]" />)
          : categories.slice(0, 6).map((c, i) => {
              const Icon = categoryIcon(c.name);
              return (
                <Reveal key={c.name} delay={(i % 3) * 0.08}>
                  <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="group card-surface relative block aspect-[4/5] overflow-hidden">
                    <SmartImage blend src={productThumb(c.cover)} alt="" className="absolute inset-0 h-full w-full object-contain p-10 pb-24 transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 md:p-7">
                      <div>
                        <Icon size={20} className="mb-2 text-gold-dark" />
                        <h3 className="font-display text-3xl leading-none md:text-4xl">{c.name}</h3>
                        <p className="mt-2 text-[11px] uppercase tracking-wide2 text-ink-muted">{c.count} {c.count === 1 ? "piece" : "pieces"}</p>
                      </div>
                      <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/30 transition-all duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory"><LuArrowUpRight size={18} /></span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
      </div>
    </section>
  );
}

function Spotlight({ product }) {
  if (!product) return null;
  return (
    <section className="bg-ink text-ivory">
      <div className="container-x grid items-center gap-10 py-20 md:grid-cols-2 md:py-28">
        <Reveal className="relative order-2 md:order-1">
          <p className="eyebrow !text-gold-light">Editor's pick</p>
          <p className="mt-6 text-[11px] uppercase tracking-wide2 text-ivory/55">{product.brand}</p>
          <h2 className="mt-2 font-display text-5xl leading-[1.02] md:text-6xl">{product.name}</h2>
          <p className="mt-6 line-clamp-4 max-w-md text-[15px] leading-relaxed text-ivory/65">{product.description}</p>
          <p className="mt-8 font-display text-4xl text-gold-light">{money(product.price)}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to={`/product/${product._id}`} className="btn btn-gold">Discover the piece</Link>
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="btn btn-outline-light">More {product.category}</Link>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="order-1 md:order-2">
          <Link to={`/product/${product._id}`} className="group relative block aspect-square bg-bone">
            <div className="absolute inset-4 border border-gold/50 transition-all duration-700 group-hover:inset-2" />
            <SmartImage blend src={productImage(product)} alt={product.name} className="h-full w-full object-contain p-12 transition-transform duration-700 group-hover:scale-105" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

const standards = [
  [LuShieldCheck, "Authenticity, always", "Every piece is sourced with provenance you can trust."],
  [LuTruck, "Complimentary shipping", "Insured delivery, free above the threshold."],
  [LuLock, "Secure payments", "Encrypted checkout, powered by Stripe."],
  [LuHeadphones, "Dedicated concierge", "A real person, ready to help before and after you buy."],
];

function Standard() {
  return (
    <section className="container-x py-24">
      <Reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow">The Nuelmart standard</p><h2 className="section-title mt-3">Luxury is in the details.</h2></Reveal>
      <div className="mt-14 grid gap-px bg-sand sm:grid-cols-2 lg:grid-cols-4">
        {standards.map(([Icon, title, text], i) => (
          <Reveal key={title} delay={i * 0.07} className="bg-ivory p-8 text-center">
            <Icon size={28} className="mx-auto text-gold-dark" strokeWidth={1.4} />
            <h3 className="mt-5 font-display text-2xl">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function About({ stats }) {
  return (
    <section id="about" className="scroll-mt-24 bg-bone py-24 md:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <p className="eyebrow">About {site.name}</p>
          <h2 className="section-title mt-4">A quieter kind of luxury.</h2>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-muted">Nuelmart was founded on a simple belief: the things you live with should be chosen, not collected. We bring together fashion, timepieces, footwear and technology from makers we trust — then deliver them with the care they deserve.</p>
          <Link to="/contact" className="btn btn-outline mt-9">Speak with our concierge</Link>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-3 gap-px bg-sand">
          {stats.map(([n, label]) => (
            <div key={label} className="bg-bone px-4 py-10 text-center"><p className="font-display text-5xl text-gold-dark md:text-6xl">{n}</p><p className="mt-2 text-[11px] uppercase tracking-wide2 text-ink-muted">{label}</p></div>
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

  const { picks, spotlight, arrivals } = useMemo(() => {
    const inStock = products.filter((p) => p.countInStock > 0);
    const byRating = [...inStock].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const featured = inStock.filter((p) => p.featured);
    const pool = [...featured, ...byRating.filter((p) => !p.featured)];
    return { picks: pool.slice(0, 3), spotlight: featured[0] || [...inStock].sort((a, b) => b.price - a.price)[0], arrivals: products.slice(0, 8) };
  }, [products]);

  const loading = isloading && products.length === 0;

  return (
    <>
      <Hero picks={picks} loading={loading} />
      <Marquee names={categories.map((c) => c.name)} />
      <Collections categories={categories} loading={loading} />

      <section className="container-x pb-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Just landed</p><h2 className="section-title mt-3">New arrivals</h2></div>
          <Link to="/shop?sort=newest" className="link-underline inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-wide2">Shop new in <LuArrowRight size={15} /></Link>
        </Reveal>
        <div className="mt-12">
          {loading ? <ProductGridSkeleton /> : error && !products.length ? (
            <div className="py-16 text-center"><p className="text-ink-muted">We couldn't load the collection.</p><button onClick={refetch} className="btn btn-outline btn-sm mt-5">Try again</button></div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
              {arrivals.map((p, i) => <Reveal key={p._id} delay={(i % 4) * 0.06}><ProductCard product={p} /></Reveal>)}
            </div>
          )}
        </div>
      </section>

      <Spotlight product={spotlight} />
      <Standard />
      <RecentlyViewed />
      <div className="mt-24" />
      <About stats={[[products.length || "—", "Pieces"], [categories.length || "—", "Collections"], [brands.length || "—", "Brands"]]} />
      <Newsletter />
    </>
  );
}
