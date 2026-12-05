/* eslint-disable react/prop-types */
const STYLES = {
  pending: "bg-sand text-ink-muted",
  paid: "bg-gold/20 text-gold-dark",
  processing: "bg-gold/20 text-gold-dark",
  shipped: "bg-sky-100 text-sky-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-wine/10 text-wine",
};

export default function StatusBadge({ status }) {
  return <span className={`inline-block px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide2 ${STYLES[status] || STYLES.pending}`}>{status}</span>;
}
