/* eslint-disable react/prop-types */
import { LuCheck } from "react-icons/lu";
import { sameCategory } from "../../lib/search";

const PRESETS = [
  ["Under $100", 0, 100], ["$100 – $500", 100, 500], ["$500 – $1,000", 500, 1000], ["Over $1,000", 1000, 0],
];

export default function FilterPanel({ categories, brands, total, category, brandSel, min, max, inStock, onChange }) {
  const Title = ({ children }) => <h3 className="mb-4 text-[11px] font-medium uppercase tracking-luxe text-gold-dark">{children}</h3>;
  const toggleBrand = (b) => onChange({ brand: (brandSel.includes(b) ? brandSel.filter((x) => x !== b) : [...brandSel, b]).join(",") });

  return (
    <div className="space-y-10">
      <section>
        <Title>Category</Title>
        <ul className="space-y-1">
          <li><button onClick={() => onChange({ category: "" })} className={`flex w-full justify-between py-1.5 text-left text-sm transition hover:text-gold-dark ${!category ? "font-medium" : "text-ink-muted"}`}>All pieces <span className="text-xs">{total}</span></button></li>
          {categories.map((c) => (
            <li key={c.name}><button onClick={() => onChange({ category: c.name })} className={`flex w-full justify-between py-1.5 text-left text-sm transition hover:text-gold-dark ${category && sameCategory(category, c.name) ? "font-medium" : "text-ink-muted"}`}>{c.name} <span className="text-xs">{c.count}</span></button></li>
          ))}
        </ul>
      </section>

      {brands.length > 1 && (
        <section>
          <Title>Brand</Title>
          <ul className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
            {brands.map((b) => {
              const on = brandSel.includes(b);
              return (
                <li key={b}>
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <span className={`grid h-[18px] w-[18px] place-items-center border transition ${on ? "border-ink bg-ink text-ivory" : "border-ink/30"}`}>{on && <LuCheck size={12} />}</span>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => toggleBrand(b)} />
                    {b}
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <Title>Price</Title>
        <div className="flex items-center gap-3">
          <input aria-label="Minimum price" type="number" min="0" inputMode="numeric" placeholder="Min" value={min || ""} onChange={(e) => onChange({ min: e.target.value })} className="field !py-2 text-center" />
          <span className="text-ink-muted">–</span>
          <input aria-label="Maximum price" type="number" min="0" inputMode="numeric" placeholder="Max" value={max || ""} onChange={(e) => onChange({ max: e.target.value })} className="field !py-2 text-center" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map(([label, lo, hi]) => {
            const on = min === lo && max === hi;
            return <button key={label} onClick={() => onChange({ min: on ? "" : lo || "", max: on ? "" : hi || "" })} className={`border px-3 py-1.5 text-xs transition ${on ? "border-ink bg-ink text-ivory" : "border-sand hover:border-ink"}`}>{label}</button>;
          })}
        </div>
      </section>

      <section>
        <label className="flex cursor-pointer items-center justify-between text-sm">
          Available now
          <span className={`relative h-6 w-11 rounded-full transition ${inStock ? "bg-ink" : "bg-sand"}`}>
            <span className={`absolute top-1 h-4 w-4 rounded-full bg-ivory transition-all ${inStock ? "left-6" : "left-1"}`} />
            <input type="checkbox" className="sr-only" checked={inStock} onChange={(e) => onChange({ stock: e.target.checked ? "1" : "" })} />
          </span>
        </label>
      </section>
    </div>
  );
}
