/* eslint-disable react/prop-types */
import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { LuChevronDown } from "react-icons/lu";

export function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-sand">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-5 text-left text-[12px] font-medium uppercase tracking-wide2">
        {title}
        <LuChevronDown size={18} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="pb-6 text-sm leading-relaxed text-ink-muted">{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
