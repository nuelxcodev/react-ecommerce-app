/* eslint-disable react/prop-types */
import { LuHeart } from "react-icons/lu";
import { toast } from "react-toastify";
import { useWishlist } from "../../context/Store";

export default function WishlistButton({ product, className = "" }) {
  const { has, toggle } = useWishlist();
  const saved = has(product._id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(product._id);
        toast(saved ? "Removed from your wishlist" : "Saved to your wishlist", { className: "nm-toast", toastId: `w-${product._id}` });
      }}
      className={`grid h-10 w-10 place-items-center rounded-full bg-ivory/90 backdrop-blur transition hover:scale-110 hover:bg-ivory ${className}`}
    >
      <LuHeart size={18} className={`transition-colors ${saved ? "fill-wine text-wine" : "text-ink"}`} />
    </button>
  );
}
