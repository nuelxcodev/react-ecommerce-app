const norm = (s) =>
  String(s ?? "").toLowerCase().normalize("NFKD").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();

const FIELDS = [
  ["name", 3], ["brand", 2], ["category", 2], ["color", 1], ["material", 1], ["description", 0.4],
];

/** Every word must match somewhere (AND). Singular/plural tolerant ("watch" ~ "watches"). Best matches first. */
export function searchProducts(products, query) {
  const terms = norm(query).split(" ").filter(Boolean);
  if (!terms.length) return products;
  const scored = [];
  for (const p of products) {
    let score = 0;
    const ok = terms.every((term) => {
      const stem = term.length > 3 ? term.replace(/e?s$/, "") : term;
      let hit = false;
      for (const [field, weight] of FIELDS) {
        const v = norm(p[field]);
        if (v.includes(term) || v.includes(stem)) { score += weight; hit = true; }
      }
      return hit;
    });
    if (ok) scored.push([score, p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, p]) => p);
}

/** Case/plural-insensitive category comparison, so legacy links like ?category=Watches or ?category=watch both work. */
const singular = (w) => (/(ch|sh|x|ss)es$/.test(w) ? w.slice(0, -2) : w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
export const sameCategory = (a, b) => singular(norm(a)) === singular(norm(b));
