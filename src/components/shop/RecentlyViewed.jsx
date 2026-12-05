/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { useCatalog } from "../../context/Data";
import { useRecentlyViewed } from "../../context/Store";
import ProductCard from "./ProductCard";
import Reveal from "../ui/Reveal";

export default function RecentlyViewed({ exclude, limit = 4 }) {
  const { ids } = useRecentlyViewed();
  const { data } = useCatalog();
  const items = useMemo(() => {
    const map = new Map(data.products.map((p) => [p._id, p]));
    return ids.filter((id) => id !== exclude).map((id) => map.get(id)).filter(Boolean).slice(0, limit);
  }, [ids, data.products, exclude, limit]);
  if (items.length === 0) return null;
  return (
    <section className="container-x mt-24">
      <Reveal><p className="eyebrow">Pick up where you left off</p><h2 className="section-title mt-3">Recently viewed</h2></Reveal>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {items.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
}
