import { useEffect } from "react";
import { useCatalog } from "./Data";
import { Store } from "./Store";
import { useContext } from "react";

/**
 * Prices and stock in a saved bag can go stale (the admin edits a product, an item sells out or is deleted).
 * Whenever the catalogue loads, refresh the bag from it. Checkout re-prices on the server regardless.
 */
export default function CartSync() {
  const { data, isloading, error } = useCatalog();
  const { state, dispatch } = useContext(Store);

  useEffect(() => {
    if (isloading || error || !data.products.length || !state.cart.length) return;
    const byId = new Map(data.products.map((p) => [p._id, p]));
    const next = state.cart
      .filter((i) => byId.has(i._id) && byId.get(i._id).countInStock > 0)
      .map((i) => {
        const p = byId.get(i._id);
        return { ...i, price: p.price, name: p.name, image: p.image, thumbnail: p.thumbnail, countInStock: p.countInStock, quantity: Math.min(i.quantity, p.countInStock) };
      });
    if (JSON.stringify(next) !== JSON.stringify(state.cart)) dispatch({ type: "SYNC_CART", payload: next });
  }, [data.products, isloading, error, state.cart, dispatch]);

  return null;
}
