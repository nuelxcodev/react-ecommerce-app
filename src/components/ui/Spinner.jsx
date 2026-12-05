/* eslint-disable react/prop-types */
export default function Spinner({ className = "h-5 w-5", light = false }) {
  return (
    <span role="status" aria-label="Loading" className={`inline-block animate-spin rounded-full border-2 ${light ? "border-ivory/30 border-t-ivory" : "border-ink/20 border-t-ink"} ${className}`} />
  );
}
