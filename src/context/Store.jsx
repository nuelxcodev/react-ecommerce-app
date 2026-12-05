/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

export const Store = createContext();

const KEYS = { cart: "nm:cart", wishlist: "nm:wishlist", recent: "nm:recent" };

function read(key, fallback, legacyKey) {
  try {
    const raw = localStorage.getItem(key) ?? (legacyKey ? localStorage.getItem(legacyKey) : null);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full / private mode */ }
}

// Only what the bag needs – not the whole product document.
export const toCartItem = (p, quantity) => ({
  _id: p._id, slug: p.slug, name: p.name, price: p.price, brand: p.brand, category: p.category,
  image: p.image, thumbnail: p.thumbnail, countInStock: p.countInStock, quantity,
});
const clamp = (q, max) => Math.max(1, Math.min(Number(q) || 1, max > 0 ? max : 1));

const initialState = () => ({
  cart: read(KEYS.cart, [], "cart"), // "cart" = the key the previous version used
  wishlist: read(KEYS.wishlist, []),
  recent: read(KEYS.recent, []),
});

function reducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": { // payload: product + absolute quantity (same contract as before)
      const item = toCartItem(action.payload, clamp(action.payload.quantity, action.payload.countInStock));
      const exists = state.cart.some((i) => i._id === item._id);
      return { ...state, cart: exists ? state.cart.map((i) => (i._id === item._id ? item : i)) : [...state.cart, item] };
    }
    case "SET_QTY":
      return { ...state, cart: state.cart.map((i) => (i._id === action.id ? { ...i, quantity: clamp(action.quantity, i.countInStock) } : i)) };
    case "DELETE_ITEMS":
      return { ...state, cart: state.cart.filter((i) => i._id !== action.payload._id) };
    case "SYNC_CART":
      return { ...state, cart: action.payload };
    case "RESET_CART":
      return { ...state, cart: [] };
    case "TOGGLE_WISH":
      return { ...state, wishlist: state.wishlist.includes(action.id) ? state.wishlist.filter((i) => i !== action.id) : [action.id, ...state.wishlist] };
    case "PUSH_RECENT":
      return { ...state, recent: [action.id, ...state.recent.filter((i) => i !== action.id)].slice(0, 12) };
    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  // Persist outside the reducer (reducers must stay pure)
  useEffect(() => write(KEYS.cart, state.cart), [state.cart]);
  useEffect(() => write(KEYS.wishlist, state.wishlist), [state.wishlist]);
  useEffect(() => write(KEYS.recent, state.recent), [state.recent]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEYS.cart) dispatch({ type: "SYNC_CART", payload: read(KEYS.cart, []) });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

/* ------------------------------ hooks ------------------------------ */

export function useCart() {
  const { state, dispatch } = useContext(Store);
  const items = state.cart;
  const count = useMemo(() => items.reduce((n, i) => n + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((n, i) => n + i.quantity * i.price, 0), [items]);

  /** Adds `qty` to what is already in the bag, never beyond stock. Returns { ok, quantity, capped }. */
  const add = useCallback(
    (product, qty = 1) => {
      if (!product || product.countInStock < 1) return { ok: false, quantity: 0, capped: false };
      const current = items.find((i) => i._id === product._id)?.quantity || 0;
      const wanted = current + qty;
      const quantity = Math.min(wanted, product.countInStock);
      dispatch({ type: "ADD_ITEM", payload: { ...product, quantity } });
      return { ok: true, quantity, capped: quantity < wanted };
    },
    [items, dispatch]
  );
  const setQty = useCallback((id, quantity) => dispatch({ type: "SET_QTY", id, quantity }), [dispatch]);
  const remove = useCallback((item) => dispatch({ type: "DELETE_ITEMS", payload: item }), [dispatch]);
  const clear = useCallback(() => dispatch({ type: "RESET_CART" }), [dispatch]);

  return { items, count, subtotal, add, setQty, remove, clear };
}

export function useWishlist() {
  const { state, dispatch } = useContext(Store);
  const toggle = useCallback((id) => dispatch({ type: "TOGGLE_WISH", id }), [dispatch]);
  const has = useCallback((id) => state.wishlist.includes(id), [state.wishlist]);
  return { ids: state.wishlist, toggle, has, count: state.wishlist.length };
}

export function useRecentlyViewed() {
  const { state, dispatch } = useContext(Store);
  const push = useCallback((id) => dispatch({ type: "PUSH_RECENT", id }), [dispatch]);
  return { ids: state.recent, push };
}
