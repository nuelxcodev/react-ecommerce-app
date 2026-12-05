/* eslint-disable react/prop-types */
import { money, discountPercent } from "../../lib/format";

export default function Price({ product, size = "md", className = "" }) {
  const off = discountPercent(product);
  const main = size === "lg" ? "text-3xl font-display" : size === "sm" ? "text-sm" : "text-[15px]";
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2.5 ${className}`}>
      <span className={`${main} ${off ? "text-wine" : ""} font-medium`}>{money(product.price)}</span>
      {off > 0 && <span className="text-xs text-ink-muted line-through">{money(product.compareAtPrice)}</span>}
    </span>
  );
}
