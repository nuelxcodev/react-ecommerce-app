import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { LuArrowRight, LuSearch, LuX } from "react-icons/lu";
import { useCatalog } from "../../context/Data";
import { useUI } from "../../context/UI";
import { useDebounce, useKey, useLockBody } from "../../hooks";
import { searchProducts } from "../../lib/search";
import { productThumb } from "../../lib/images";
import { money } from "../../lib/format";
import SmartImage from "../ui/SmartImage";

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUI();
  const { data, categories } = useCatalog();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [q, setQ] = useState("");
  const dq = useDebounce(q, 150);
  const close = () => setSearchOpen(false);

  useLockBody(searchOpen);
  useKey("Escape", close, searchOpen);

  // "/" or Ctrl/⌘+K opens search from anywhere
  useEffect(() => {
    const fn = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName);
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [setSearchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 120);
    else setQ("");
  }, [searchOpen]);

  const results = useMemo(() => (dq.trim() ? searchProducts(data.products, dq) : []), [data.products, dq]);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    close();
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <m.div className="fixed inset-0 z-[85]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={close} />
          <m.div role="dialog" aria-modal="true" aria-label="Search" className="relative max-h-[88vh] overflow-y-auto bg-ivory shadow-lift" initial={{ y: -40 }} animate={{ y: 0 }} exit={{ y: -40 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <div className="container-x py-6 md:py-10">
              <form onSubmit={submit} className="flex items-center gap-4 border-b border-ink pb-4">
                <LuSearch size={22} className="shrink-0" />
                <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search watches, bags, sneakers…" aria-label="Search products" className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-ink/30 md:text-4xl" />
                <button type="button" onClick={close} aria-label="Close search" className="grid h-10 w-10 shrink-0 place-items-center"><LuX size={24} /></button>
              </form>

              {!dq.trim() ? (
                <div className="py-8">
                  <p className="eyebrow">Popular collections</p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {categories.slice(0, 8).map((c) => (
                      <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} onClick={close} className="border border-sand px-5 py-2.5 text-[12px] uppercase tracking-wide2 transition hover:border-ink hover:bg-ink hover:text-ivory">{c.name}</Link>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 ? (
                <p className="py-12 text-center text-ink-muted">No pieces found for “{dq}”. Try a different word.</p>
              ) : (
                <div className="py-8">
                  <ul className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
                    {results.slice(0, 6).map((p) => (
                      <li key={p._id}>
                        <Link to={`/product/${p._id}`} onClick={close} className="group flex items-center gap-5 py-2.5">
                          <span className="card-surface h-20 w-20 shrink-0"><SmartImage src={productThumb(p)} alt="" blend className="h-full w-full object-contain p-2" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[10px] uppercase tracking-wide2 text-ink-muted">{p.brand}</span>
                            <span className="block truncate font-display text-xl group-hover:text-gold-dark">{p.name}</span>
                          </span>
                          <span className="text-sm">{money(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button onClick={submit} className="link-underline mt-6 inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-wide2">View all {results.length} results <LuArrowRight size={15} /></button>
                </div>
              )}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
