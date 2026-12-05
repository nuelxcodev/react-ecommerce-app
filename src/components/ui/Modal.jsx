/* eslint-disable react/prop-types */
import { AnimatePresence, m } from "framer-motion";
import { useKey, useLockBody } from "../../hooks";

export default function Modal({ open, onClose, title, children, actions }) {
  useLockBody(open);
  useKey("Escape", onClose, open);
  return (
    <AnimatePresence>
      {open && (
        <m.div className="fixed inset-0 z-[90] grid place-items-center p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={onClose} />
          <m.div role="dialog" aria-modal="true" aria-label={title} className="relative w-full max-w-md bg-ivory p-8 shadow-lift" initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, opacity: 0 }}>
            <h3 className="font-display text-2xl">{title}</h3>
            <div className="mt-3 text-sm leading-relaxed text-ink-muted">{children}</div>
            <div className="mt-8 flex justify-end gap-3">{actions}</div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
