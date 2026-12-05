/* eslint-disable react/prop-types */
import { LuMinus, LuPlus } from "react-icons/lu";

export default function QuantityStepper({ value, onChange, max = 99, size = "md" }) {
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div className={`inline-flex ${h} items-center border border-ink/25`}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className="grid h-full w-10 place-items-center transition hover:bg-bone disabled:opacity-30">
        <LuMinus size={14} />
      </button>
      <span className="w-8 select-none text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-full w-10 place-items-center transition hover:bg-bone disabled:opacity-30">
        <LuPlus size={14} />
      </button>
    </div>
  );
}
