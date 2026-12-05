/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuImage, LuTrash2, LuUpload } from "react-icons/lu";
import { toast } from "react-toastify";

export const MAX_IMAGES = 8;
const MAX_BYTES = 6 * 1024 * 1024;
const OK = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** items: [{ id, url, path? (already on server), file? (new upload) }] – the first image is the primary one. */
export default function ImageUploader({ items, onChange }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);

  const addFiles = (fileList) => {
    const room = MAX_IMAGES - items.length;
    const fresh = [];
    for (const file of Array.from(fileList)) {
      if (!OK.includes(file.type)) { toast.error(`${file.name}: use JPEG, PNG, WebP or AVIF`, { className: "nm-toast" }); continue; }
      if (file.size > MAX_BYTES) { toast.error(`${file.name} is larger than 6 MB`, { className: "nm-toast" }); continue; }
      if (fresh.length >= room) { toast.info(`Up to ${MAX_IMAGES} images per product`, { className: "nm-toast" }); break; }
      fresh.push({ id: crypto.randomUUID(), url: URL.createObjectURL(file), file });
    }
    if (fresh.length) onChange([...items, ...fresh]);
  };

  const remove = (i) => { const it = items[i]; if (it.file) URL.revokeObjectURL(it.url); onChange(items.filter((_, j) => j !== i)); };
  const move = (i, d) => { const next = [...items]; const [it] = next.splice(i, 1); next.splice(i + d, 0, it); onChange(next); };

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
        onClick={() => input.current?.click()} role="button" tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-6 py-10 text-center transition ${over ? "border-gold bg-gold/10" : "border-ink/30 hover:border-ink hover:bg-bone/60"}`}
      >
        <LuUpload size={24} className="text-gold-dark" />
        <p className="text-sm"><span className="font-medium underline">Click to upload</span> or drag images here</p>
        <p className="text-xs text-ink-muted">JPEG, PNG, WebP or AVIF · up to 6 MB each · max {MAX_IMAGES} · automatically optimised</p>
        <input ref={input} type="file" accept={OK.join(",")} multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      {items.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((it, i) => (
            <li key={it.id} className="group relative">
              <div className="card-surface aspect-square overflow-hidden border border-sand">
                <img src={it.url} alt={`Product image ${i + 1}`} className="h-full w-full object-contain p-2 img-blend" />
              </div>
              {i === 0 && <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide2 text-ivory">Primary</span>}
              {it.file && <span className="absolute right-2 top-2 bg-gold px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide2 text-ink">New</span>}
              <div className="mt-1.5 flex items-center justify-between">
                <span className="flex">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier" className="p-1.5 disabled:opacity-25"><LuChevronLeft size={16} /></button>
                  <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move later" className="p-1.5 disabled:opacity-25"><LuChevronRight size={16} /></button>
                </span>
                <button type="button" onClick={() => remove(i)} aria-label="Remove image" className="p-1.5 text-ink-muted hover:text-wine"><LuTrash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items.length === 0 && <p className="mt-3 flex items-center gap-2 text-xs text-ink-muted"><LuImage size={14} /> At least one image is required.</p>}
    </div>
  );
}
