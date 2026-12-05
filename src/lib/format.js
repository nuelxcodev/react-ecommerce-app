const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const money = (n) => {
  const v = Number(n) || 0;
  return Number.isInteger(v) ? whole.format(v) : cents.format(v);
};

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

/** Mongo ObjectIds embed their creation time – works for legacy documents that have no createdAt. */
export const createdAt = (p) => (p?._id ? parseInt(String(p._id).slice(0, 8), 16) * 1000 : 0);
export const isNewArrival = (p, days = 45) => Date.now() - createdAt(p) < days * 864e5;

export const discountPercent = (p) =>
  p?.compareAtPrice > p?.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0;

export const shippingFor = (subtotal, cfg) =>
  subtotal === 0 || subtotal >= cfg.freeThreshold ? 0 : cfg.flatFee;

export const orderNumber = (id) => String(id || "").slice(-8).toUpperCase();
