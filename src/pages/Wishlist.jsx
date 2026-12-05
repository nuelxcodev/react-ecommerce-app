import { useMemo } from "react";
import { LuHeart } from "react-icons/lu";
import { useCatalog } from "../context/Data";
import { useWishlist } from "../context/Store";
import { useDocumentTitle } from "../hooks";
import EmptyState from "../components/ui/EmptyState";
import ProductCard from "../components/shop/ProductCard";
import { ProductGridSkeleton } from "../components/ui/Skeleton";

export default function Wishlist() {
  useDocumentTitle("Wishlist");
  const { ids } = useWishlist();
  const { data, isloading } = useCatalog();
  const items = useMemo(() => {
    const map = new Map(data.products.map((p) => [p._id, p]));
    return ids.map((id) => map.get(id)).filter(Boolean);
  }, [ids, data.products]);

  return (
    <div className="container-x py-12 md:py-16">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mt-3 font-display text-5xl md:text-6xl">Your wishlist</h1>
      <div className="mt-12">
        {isloading && !data.products.length ? <ProductGridSkeleton count={4} />
          : items.length === 0 ? <EmptyState icon={LuHeart} title="Nothing saved yet" text="Tap the heart on any piece to keep it here." cta="Discover pieces" />
          : <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
      </div>
    </div>
  );
}
