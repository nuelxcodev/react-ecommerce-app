import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { useCatalog } from "../../context/Data";
import { useDocumentTitle } from "../../hooks";
import { api } from "../../lib/api";
import ProductForm from "../../components/admin/ProductForm";
import Spinner from "../../components/ui/Spinner";

export default function ProductEdit() {
  const { id } = useParams();
  const editing = !!id;
  useDocumentTitle(editing ? "Edit product · Admin" : "New product · Admin");
  const { data, isloading } = useCatalog();
  const [fetched, setFetched] = useState(null);
  const [missing, setMissing] = useState(false);
  const fromCatalog = data.products.find((p) => p._id === id);

  useEffect(() => {
    if (!editing || fromCatalog || isloading) return;
    let live = true;
    api.get(`/products/${id}`).then((r) => live && setFetched(r.data)).catch(() => live && setMissing(true));
    return () => { live = false; };
  }, [editing, id, fromCatalog, isloading]);

  const product = fromCatalog || fetched;
  return (
    <div>
      <Link to="/admin/products" className="link-underline inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide2"><LuArrowLeft size={14} /> Products</Link>
      <h1 className="mb-8 mt-4 font-display text-5xl">{editing ? "Edit product" : "New product"}</h1>
      {editing && !product ? (missing ? <p className="text-wine">Product not found.</p> : <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>)
        : <ProductForm key={product?._id || "new"} product={editing ? product : undefined} />}
    </div>
  );
}
