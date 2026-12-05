/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { LuPlus, LuX } from "react-icons/lu";
import { toast } from "react-toastify";
import { useCatalog } from "../../context/Data";
import { api, errorMessage } from "../../lib/api";
import { assetUrl } from "../../lib/images";
import ImageUploader from "./ImageUploader";
import Spinner from "../ui/Spinner";

const SPEC_FIELDS = [
  ["color", "Colour"], ["material", "Material"], ["capacity", "Capacity"], ["screenSize", "Screen size"],
  ["processor", "Processor"], ["RAM", "Memory (RAM)"], ["storage", "Storage"], ["batteryLife", "Battery life"], ["waterResistance", "Water resistance"],
];

const Section = ({ title, hint, children }) => (
  <section className="border border-sand bg-white p-6 md:p-8">
    <h2 className="font-display text-2xl">{title}</h2>
    {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
    <div className="mt-6">{children}</div>
  </section>
);
const Err = ({ e }) => (e ? <p role="alert" className="mt-1 text-xs text-wine">{e.message}</p> : null);
const L = ({ children, htmlFor }) => <label htmlFor={htmlFor} className="label">{children}</label>;

export default function ProductForm({ product }) {
  const navigate = useNavigate();
  const { categories, refetch } = useCatalog();
  const editing = !!product;
  const [progress, setProgress] = useState(null);
  const [images, setImages] = useState([]);
  const [features, setFeatures] = useState(product?.keyFeatures || []);
  const [featureText, setFeatureText] = useState("");
  const [imageError, setImageError] = useState("");

  const defaults = useMemo(() => ({
    name: product?.name || "", brand: product?.brand || "", category: product?.category || "", description: product?.description || "",
    price: product?.price ?? "", compareAtPrice: product?.compareAtPrice ?? "", countInStock: product?.countInStock ?? "", featured: !!product?.featured,
    ...Object.fromEntries(SPEC_FIELDS.map(([k]) => [k, typeof product?.[k] === "object" && product?.[k] ? Object.values(product[k]).join(" / ") : product?.[k] || ""])),
  }), [product]);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: defaults });

  useEffect(() => {
    const paths = product?.images?.length ? product.images : product?.image ? [product.image] : [];
    setImages(paths.map((p) => ({ id: p, path: p, url: assetUrl(p) })));
  }, [product]);
  useEffect(() => () => images.forEach((i) => i.file && URL.revokeObjectURL(i.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const addFeature = () => {
    const t = featureText.trim();
    if (t && features.length < 12 && !features.includes(t)) setFeatures([...features, t]);
    setFeatureText("");
  };

  const onSubmit = async (v) => {
    if (!images.length) return setImageError("Add at least one image.");
    setImageError("");
    const fd = new FormData();
    ["name", "brand", "category", "description", "price", "compareAtPrice", "countInStock", ...SPEC_FIELDS.map(([k]) => k)].forEach((k) => fd.append(k, String(v[k] ?? "").trim()));
    fd.append("featured", v.featured ? "true" : "false");
    fd.append("keyFeatures", JSON.stringify(features));
    let n = 0;
    const order = images.map((i) => (i.file ? `new:${n++}` : i.path));
    images.filter((i) => i.file).forEach((i) => fd.append("images", i.file));
    fd.append("imageOrder", JSON.stringify(order));

    try {
      setProgress(0);
      const cfg = { onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100)), timeout: 120000 };
      if (editing) await api.put(`/admin/products/${product._id}`, fd, cfg);
      else await api.post("/admin/products", fd, cfg);
      await refetch(); // storefront + admin lists show the change immediately
      toast.success(editing ? "Product updated" : "Product created", { className: "nm-toast" });
      navigate("/admin/products");
    } catch (err) {
      toast.error(errorMessage(err), { className: "nm-toast" });
      setProgress(null);
    }
  };

  const price = Number(watch("price"));
  const saving = progress !== null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 xl:grid-cols-[1fr_340px]" noValidate>
      <div className="space-y-6">
        <Section title="Images" hint="The first image is the primary one shown on cards. Reorder with the arrows.">
          <ImageUploader items={images} onChange={(i) => { setImages(i); setImageError(""); }} />
          {imageError && <p role="alert" className="mt-2 text-xs text-wine">{imageError}</p>}
        </Section>

        <Section title="Details">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><L htmlFor="name">Name</L><input id="name" className="input" {...register("name", { required: "Name is required", maxLength: { value: 140, message: "Max 140 characters" } })} /><Err e={errors.name} /></div>
            <div><L htmlFor="brand">Brand</L><input id="brand" className="input" {...register("brand", { required: "Brand is required" })} /><Err e={errors.brand} /></div>
            <div>
              <L htmlFor="category">Category</L>
              <input id="category" list="cats" className="input" placeholder="e.g. Watches" {...register("category", { required: "Category is required" })} />
              <datalist id="cats">{categories.map((c) => <option key={c.name} value={c.name} />)}</datalist><Err e={errors.category} />
            </div>
            <div className="sm:col-span-2"><L htmlFor="description">Description</L><textarea id="description" rows={5} className="input resize-y" {...register("description", { required: "Description is required" })} /><Err e={errors.description} /></div>
          </div>
        </Section>

        <Section title="Highlights" hint="Short selling points shown on the product page (up to 12).">
          <div className="flex gap-2">
            <input className="input" value={featureText} placeholder="e.g. Sapphire crystal glass" onChange={(e) => setFeatureText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(); } }} />
            <button type="button" onClick={addFeature} className="btn btn-outline btn-sm shrink-0"><LuPlus size={15} /> Add</button>
          </div>
          {features.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{features.map((f) => <li key={f} className="inline-flex items-center gap-2 bg-bone px-3 py-1.5 text-sm">{f}<button type="button" aria-label={`Remove ${f}`} onClick={() => setFeatures(features.filter((x) => x !== f))}><LuX size={14} /></button></li>)}</ul>}
        </Section>

        <Section title="Specifications" hint="Optional – only fill what applies to this product.">
          <div className="grid gap-5 sm:grid-cols-2">{SPEC_FIELDS.map(([k, label]) => <div key={k}><L htmlFor={k}>{label}</L><input id={k} className="input" {...register(k)} /></div>)}</div>
        </Section>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:h-fit">
        <Section title="Pricing & stock">
          <div className="space-y-5">
            <div><L htmlFor="price">Price (USD)</L><input id="price" type="number" step="0.01" min="0" inputMode="decimal" className="input" {...register("price", { required: "Price is required", min: { value: 0, message: "Must be 0 or more" } })} /><Err e={errors.price} /></div>
            <div><L htmlFor="compareAtPrice">Compare-at price (optional)</L><input id="compareAtPrice" type="number" step="0.01" min="0" inputMode="decimal" className="input" {...register("compareAtPrice", { validate: (v) => !v || Number(v) > price || "Must be higher than the price" })} /><p className="mt-1 text-xs text-ink-muted">Shows a strike-through price and discount badge.</p><Err e={errors.compareAtPrice} /></div>
            <div><L htmlFor="countInStock">Units in stock</L><input id="countInStock" type="number" step="1" min="0" inputMode="numeric" className="input" {...register("countInStock", { required: "Stock is required", min: { value: 0, message: "Must be 0 or more" }, validate: (v) => Number.isInteger(Number(v)) || "Whole numbers only" })} /><Err e={errors.countInStock} /></div>
            <label className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#b08d57]" {...register("featured")} /> Feature on the homepage</label>
          </div>
        </Section>

        <div className="space-y-3">
          <button disabled={saving} className="btn btn-primary w-full">{saving ? <><Spinner light className="h-4 w-4" /> {progress < 100 ? `Uploading ${progress}%` : "Saving…"}</> : editing ? "Save changes" : "Publish product"}</button>
          {saving && <div className="h-1 bg-sand"><div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} /></div>}
          <button type="button" disabled={saving} onClick={() => navigate("/admin/products")} className="btn btn-outline w-full">Cancel</button>
        </div>
      </div>
    </form>
  );
}
