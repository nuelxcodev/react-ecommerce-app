/* eslint-disable react/prop-types */
import { memo } from "react";
import { Link } from "react-router-dom";
import { LuShoppingBag } from "react-icons/lu";
import { toast } from "react-toastify";
import SmartImage from "../ui/SmartImage";
import Price from "../ui/Price";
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
    if (!res.ok) return toast.error("This piece is currently unavailable.", { className: "nm-toast" });
    if (res.capped) toast.info("You've reached the available stock for this piece.", { className: "nm-toast" });
    setCartOpen(true);
  };

  return (
    <article className="group relative">
      <Link to={`/product/${product._id}`} className="block" aria-label={product.name}>
        <div className="card-surface relative aspect-[4/5] overflow-hidden">
          <SmartImage src={productThumb(product)} alt={product.name} blend className={`absolute inset-0 h-full w-full object-contain p-7 transition-all duration-700 ease-out group-hover:scale-105 ${second ? "group-hover:opacity-0" : ""} ${soldOut ? "grayscale" : ""}`} />
          {second && <SmartImage src={second} alt="" blend className="absolute inset-0 h-full w-full object-contain p-7 opacity-0 transition-opacity duration-700 group-hover:!opacity-100" />}
          {badge && (
            <span className={`absolute left-3 top-3 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide2 ${off && !soldOut ? "bg-wine text-ivory" : "bg-ink text-ivory"}`}>{badge}</span>
          )}
        </div>
      </Link>

      <WishlistButton product={product} className="absolute right-3 top-3" />

      {!soldOut && (
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`Add ${product.name} to bag`}
          className="absolute bottom-[4.9rem] right-3 grid h-11 w-11 place-items-center bg-ink text-ivory shadow-soft transition hover:bg-gold-dark md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
        >
          <LuShoppingBag size={18} />
        </button>
      )}

      <div className="pt-4">
        <p className="text-[10.5px] font-medium uppercase tracking-wide2 text-ink-muted">{product.brand}</p>
        <Link to={`/product/${product._id}`} className="mt-1 block font-display text-xl leading-snug transition-colors hover:text-gold-dark">{product.name}</Link>
        <Price product={product} className="mt-1.5" />
      </div>
    </article>
  );
}

export default memo(ProductCard);
