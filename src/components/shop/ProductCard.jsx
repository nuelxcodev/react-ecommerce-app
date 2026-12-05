/* eslint-disable react/prop-types */
import { memo } from "react";
import { Link } from "react-router-dom";
import { LuShoppingCart } from "react-icons/lu";
import { toast } from "react-toastify";
import SmartImage from "../ui/SmartImage";
import Price from "../ui/Price";
import Stars from "../ui/Stars";
import WishlistButton from "./WishlistButton";
import { useCart } from "../../context/Store";
import { useUI } from "../../context/UI";
import { productGallery, productThumb } from "../../lib/images";
import { discountPercent, isNewArrival } from "../../lib/format";

function ProductCard({ product }) {
  const { add } = useCart();
  const { setCartOpen } = useUI();
  const soldOut = product.countInStock < 1;
  const off = discountPercent(product);
  const second = productGallery(product)[1];

  const badge = soldOut ? "Sold out" : off ? `−${off}%` : isNewArrival(product) ? "New" : product.countInStock <= 3 ? `Only ${product.countInStock} left` : null;

  const quickAdd = (e) => {
    e.preventDefault();
    const res = add(product, 1);
    if (!res.ok) return toast.error("This product is currently unavailable.", { className: "nm-toast" });
    if (res.capped) toast.info("You've reached the available stock for this product.", { className: "nm-toast" });
    setCartOpen(true);
  };

  return (
    <article className="group relative flex h-full flex-col rounded-3xl bg-white p-3 shadow-card ring-1 ring-sand/60 transition-all duration-500 hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/product/${product._id}`} className="block" aria-label={product.name}>
        <div className="card-surface relative aspect-[5/4] overflow-hidden rounded-2xl bg-gradient-to-b from-bone to-bone-deep/70">
          <SmartImage src={productThumb(product)} alt={product.name} blend className={`absolute inset-0 h-full w-full object-contain p-5 transition-all duration-700 ease-out group-hover:scale-105 ${second ? "group-hover:opacity-0" : ""} ${soldOut ? "grayscale" : ""}`} />
          {second && <SmartImage src={second} alt="" blend className="absolute inset-0 h-full w-full object-contain p-5 opacity-0 transition-opacity duration-700 group-hover:!opacity-100" />}
          {badge && (
            <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${soldOut ? "bg-ink text-white" : "bg-gold text-white"}`}>{badge}</span>
          )}
        </div>
      </Link>

      <WishlistButton product={product} className="absolute right-5 top-5 !h-9 !w-9 shadow-soft" />

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{product.brand}</p>
        <Link to={`/product/${product._id}`} className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-[15px] font-bold leading-snug transition-colors hover:text-gold-dark">{product.name}</Link>
        <div className="mt-1.5 min-h-[18px]"><Stars rating={product.rating} count={product.numReview} size={13} /></div>
        <Price product={product} className="mt-2 [&>span:first-child]:!text-base [&>span:first-child]:!font-bold" />
        <button
          type="button"
          onClick={quickAdd}
          disabled={soldOut}
          className="mt-3.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gold text-sm font-semibold text-white shadow-[0_10px_20px_-12px_rgba(255,107,26,0.8)] transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-muted disabled:shadow-none"
          aria-label={`Add ${product.name} to cart`}
        >
          <LuShoppingCart size={16} /> {soldOut ? "Sold out" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}

export default memo(ProductCard);
