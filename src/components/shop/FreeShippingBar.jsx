/* eslint-disable react/prop-types */
import { m } from "framer-motion";
import { LuTruck, LuCheck } from "react-icons/lu";
import { useShopConfig } from "../../context/Data";
import { money } from "../../lib/format";

/** Nudges the bag towards the complimentary-shipping threshold – a proven lever for average order value. */
export default function FreeShippingBar({ subtotal, className = "" }) {
  const { freeThreshold } = useShopConfig();
  if (!freeThreshold || subtotal <= 0) return null;
  const left = Math.max(0, freeThreshold - subtotal);
  const pct = Math.min(100, (subtotal / freeThreshold) * 100);
  return (
    <div className={className}>
      <p className="flex items-center gap-2 text-[13px]">
        {left > 0 ? <LuTruck size={16} className="text-gold-dark" /> : <LuCheck size={16} className="text-gold-dark" />}
        {left > 0 ? <span>Add <strong>{money(left)}</strong> for complimentary shipping</span> : <span>You've unlocked <strong>complimentary shipping</strong></span>}
      </p>
      <div className="mt-2.5 h-[3px] w-full bg-sand">
        <m.div className="h-full bg-gold" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
      </div>
    </div>
  );
}
