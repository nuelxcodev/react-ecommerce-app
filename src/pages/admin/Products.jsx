import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LuPencil, LuPlus, LuSearch, LuStar, LuTrash2 } from "react-icons/lu";
import { toast } from "react-toastify";
import { useCatalog } from "../../context/Data";
import { useDocumentTitle } from "../../hooks";
import { api, errorMessage } from "../../lib/api";
import { money } from "../../lib/format";
import { productThumb } from "../../lib/images";
import { searchProducts } from "../../lib/search";
import Modal from "../../components/ui/Modal";
import SmartImage from "../../components/ui/SmartImage";
import Spinner from "../../components/ui/Spinner";

export default function Products() {
  useDocumentTitle("Products · Admin");
  const { data, isloading, refetch, categories } = useCatalog();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const list = useMemo(() => searchProducts(data.products, q).filter((p) => !cat || p.category === cat), [data.products, q, cat]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/admin/products/${target._id}`);
      await refetch();
      toast.success("Product deleted", { className: "nm-toast" });
      setTarget(null);
    } catch (err) { toast.error(errorMessage(err), { className: "nm-toast" }); } finally { setDeleting(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-display text-5xl">Products</h1><p className="mt-2 text-sm text-ink-muted">{data.products.length} in your catalogue</p></div>
        <Link to="/admin/products/new" className="btn btn-primary"><LuPlus size={16} /> Add product</Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1"><LuSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" /><input className="input pl-9" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" /></div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"><option value="">All categories</option>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select>
      </div>

      <div className="mt-6 overflow-x-auto border border-sand bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-sand text-[11px] uppercase tracking-wide2 text-ink-muted"><tr><th className="p-4 font-medium">Product</th><th className="p-4 font-medium">Category</th><th className="p-4 font-medium">Price</th><th className="p-4 font-medium">Stock</th><th className="p-4" /></tr></thead>
          <tbody className="divide-y divide-sand">
            {isloading && !data.products.length ? <tr><td colSpan={5} className="p-10 text-center"><Spinner /></td></tr>
              : list.length === 0 ? <tr><td colSpan={5} className="p-10 text-center text-ink-muted">No products found.</td></tr>
              : list.map((p) => (
                <tr key={p._id} className="transition hover:bg-bone/50">
                  <td className="p-4"><div className="flex items-center gap-4"><span className="card-surface h-14 w-14 shrink-0"><SmartImage src={productThumb(p)} alt="" blend className="h-full w-full object-contain p-1" /></span><div className="min-w-0"><p className="flex items-center gap-1.5 truncate font-medium">{p.name}{p.featured && <LuStar size={13} className="shrink-0 fill-gold text-gold" aria-label="Featured" />}</p><p className="text-xs text-ink-muted">{p.brand}</p></div></div></td>
                  <td className="p-4 text-ink-muted">{p.category}</td>
                  <td className="p-4">{money(p.price)}{p.compareAtPrice > p.price && <span className="ml-2 text-xs text-ink-muted line-through">{money(p.compareAtPrice)}</span>}</td>
                  <td className="p-4"><span className={`inline-block px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide2 ${p.countInStock === 0 ? "bg-wine/10 text-wine" : p.countInStock <= 5 ? "bg-gold/20 text-gold-dark" : "bg-emerald-100 text-emerald-800"}`}>{p.countInStock === 0 ? "Out of stock" : `${p.countInStock} in stock`}</span></td>
                  <td className="p-4"><div className="flex justify-end gap-1"><Link to={`/admin/products/${p._id}/edit`} aria-label={`Edit ${p.name}`} className="grid h-9 w-9 place-items-center transition hover:bg-bone"><LuPencil size={16} /></Link><button aria-label={`Delete ${p.name}`} onClick={() => setTarget(p)} className="grid h-9 w-9 place-items-center transition hover:bg-wine/10 hover:text-wine"><LuTrash2 size={16} /></button></div></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!target} onClose={() => !deleting && setTarget(null)} title="Delete this product?"
        actions={<><button className="btn btn-outline btn-sm" disabled={deleting} onClick={() => setTarget(null)}>Cancel</button><button className="btn btn-sm bg-wine text-ivory hover:bg-wine/85" disabled={deleting} onClick={confirmDelete}>{deleting ? <Spinner light className="h-4 w-4" /> : "Delete"}</button></>}>
        “{target?.name}” and its uploaded images will be permanently removed. Past orders keep their own record of the item.
      </Modal>
    </div>
  );
}
