import { useEffect, useMemo, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { LuSearch, LuSlidersHorizontal, LuX } from "react-icons/lu";
import { useCatalog } from "../context/Data";
import { useDebounce, useDocumentTitle, useKey, useLockBody } from "../hooks";
import { createdAt, discountPercent } from "../lib/format";
import { sameCategory, searchProducts } from "../lib/search";
import FilterPanel from "../components/shop/FilterPanel";
import ProductCard from "../components/shop/ProductCard";
import EmptyState from "../components/ui/EmptyState";
import { ProductGridSkeleton } from "../components/ui/Skeleton";

const PAGE = 12;
const SORTS = [
  ["featured", "Featured"], ["newest", "Newest"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["discount", "Biggest discount"], ["name", "Name A–Z"],
];

/** Legacy route: /products?category=… */
export function LegacyProductsRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/shop${search}`} replace />;
}

export default function Shop() {
  const { data, isloading, error, refetch, categories, brands } = useCatalog();
  const [sp, setSp] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const [visible, setVisible] = useState(PAGE);

  const q = sp.get("q") || "";
  const category = sp.get("category") || "";
  const brandSel = useMemo(() => (sp.get("brand") || "").split(",").filter(Boolean), [sp]);
  const min = Number(sp.get("min")) || 0;
  const max = Number(sp.get("max")) || 0;
  const sort = sp.get("sort") || "featured";
  const inStock = sp.get("stock") === "1";

  useDocumentTitle(category || "Shop");
  useLockBody(drawer);
  useKey("Escape", () => setDrawer(false), drawer);

  const update = (patch) =>
    setSp((prev) => {
      const n = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => (v === "" || v == null ? n.delete(k) : n.set(k, String(v))));
      return n;
    }, { replace: true });

  // local search box (debounced into the URL)
  const [text, setText] = useState(q);
  const dText = useDebounce(text, 300);
  useEffect(() => setText(q), [q]);
  useEffect(() => { if (dText !== q) update({ q: dText }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [dText]);

  const filtered = useMemo(() => {
    let list = searchProducts(data.products, q);
    if (category) list = list.filter((p) => sameCategory(p.category, category));
    if (brandSel.length) list = list.filter((p) => brandSel.includes(p.brand));
    if (min) list = list.filter((p) => p.price >= min);
    if (max) list = list.filter((p) => p.price <= max);
    if (inStock) list = list.filter((p) => p.countInStock > 0);

    const sorted = [...list];
    if (sort === "newest") sorted.sort((a, b) => createdAt(b) - createdAt(a));
    else if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "discount") sorted.sort((a, b) => (discountPercent(b) || 0) - (discountPercent(a) || 0));
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (!q) sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || (a.countInStock < 1) - (b.countInStock < 1));
    return sorted;
  }, [data.products, q, category, brandSel, min, max, inStock, sort]);

  const filterKey = sp.toString();
  useEffect(() => setVisible(PAGE), [filterKey]);

  const chips = [
    q && ["Search: " + q, () => { setText(""); update({ q: "" }); }],
    category && [category, () => update({ category: "" })],
    ...brandSel.map((b) => [b, () => update({ brand: brandSel.filter((x) => x !== b).join(",") })]),
    (min || max) && [`$${min || 0}${max ? ` – $${max}` : "+"}`, () => update({ min: "", max: "" })],
    inStock && ["Available now", () => update({ stock: "" })],
  ].filter(Boolean);

  const panel = <FilterPanel categories={categories} brands={brands} total={data.products.length} category={category} brandSel={brandSel} min={min} max={max} inStock={inStock} onChange={update} />;
  const loading = isloading && data.products.length === 0;
  const shown = filtered.slice(0, visible);

  return (
    <>
      <section className="border-b border-sand bg-bone">
        <div className="container-x py-14 md:py-20">
          <p className="eyebrow">{category ? "Collection" : "The collection"}</p>
          <h1 className="mt-3 font-display text-5xl md:text-7xl">{category || (q ? "Search results" : "All pieces")}</h1>
          <p className="mt-3 text-sm text-ink-muted">{loading ? "Loading…" : `${filtered.length} ${filtered.length === 1 ? "piece" : "pieces"}`}</p>
        </div>
      </section>

      <div className="container-x grid gap-12 py-10 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-28">{panel}</div></aside>

        <div>
          <div className="flex flex-wrap items-center gap-3 border-b border-sand pb-5">
            <button className="btn btn-outline btn-sm lg:hidden" onClick={() => setDrawer(true)}><LuSlidersHorizontal size={15} /> Filters{chips.length ? ` (${chips.length})` : ""}</button>
            <div className="relative min-w-[180px] flex-1">
              <LuSearch size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search this collection" aria-label="Search products" className="field !rounded-full !py-2.5 !pl-10" />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              Sort
              <select value={sort} onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })} className="rounded-full border border-sand bg-white px-4 py-2.5 text-sm font-medium text-ink outline-none focus:border-gold">
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 py-4">
              {chips.map(([label, remove]) => (
                <button key={label} onClick={remove} className="inline-flex items-center gap-2 rounded-full bg-bone px-3.5 py-1.5 text-xs font-medium transition hover:bg-bone-deep">{label}<LuX size={13} /></button>
              ))}
              <button onClick={() => { setText(""); setSp({}, { replace: true }); }} className="link-underline ml-2 text-xs uppercase tracking-wide2">Clear all</button>
            </div>
          )}

          <div className="mt-8">
            {loading ? <ProductGridSkeleton count={9} className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3" /> : error && !data.products.length ? (
              <EmptyState icon={LuX} title="We couldn't load the collection" text="Please check your connection and try again." />
            ) : filtered.length === 0 ? (
              <div>
                <EmptyState icon={LuSearch} title="No pieces match" text="Try removing a filter or searching for something else." />
                <div className="text-center"><button onClick={() => { setText(""); setSp({}, { replace: true }); }} className="btn btn-outline">Clear filters</button></div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {shown.map((p, i) => (
                    <m.div key={p._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: Math.min(i % PAGE, 8) * 0.04 }}>
                      <ProductCard product={p} />
                    </m.div>
                  ))}
                </div>
                <div className="mt-16 text-center">
                  <p className="text-xs uppercase tracking-wide2 text-ink-muted">Showing {shown.length} of {filtered.length}</p>
                  <div className="mx-auto mt-3 h-px w-48 bg-sand"><div className="h-full bg-ink transition-all duration-500" style={{ width: `${(shown.length / filtered.length) * 100}%` }} /></div>
                  {shown.length < filtered.length && <button onClick={() => setVisible((v) => v + PAGE)} className="btn btn-outline mt-8">Load more</button>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* mobile filter drawer */}
      <AnimatePresence>
        {drawer && (
          <m.div className="fixed inset-0 z-[75] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/50" onClick={() => setDrawer(false)} />
            <m.div role="dialog" aria-modal="true" aria-label="Filters" className="absolute bottom-0 left-0 right-0 flex max-h-[88vh] flex-col bg-ivory" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex items-center justify-between border-b border-sand px-6 py-5"><h2 className="font-display text-2xl">Filters</h2><button aria-label="Close filters" onClick={() => setDrawer(false)}><LuX size={22} /></button></div>
              <div className="flex-1 overflow-y-auto px-6 py-6">{panel}</div>
              <div className="safe-bottom border-t border-sand px-6 pt-4"><button className="btn btn-primary w-full" onClick={() => setDrawer(false)}>Show {filtered.length} pieces</button></div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
