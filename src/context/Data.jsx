/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api";
import { sameCategory } from "../lib/search";

export const Datacontext = createContext({ data: { products: [] }, isloading: true });

const CACHE_KEY = "nm:catalog:v1";
export const DEFAULT_SHOP_CONFIG = { flatFee: 20, freeThreshold: 500 };

const readCache = () => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const DataProvider = ({ children }) => {
  // Stale-while-revalidate: paint instantly from the last session's copy, then refresh in the background.
  const cached = useRef(readCache());
  const [products, setProducts] = useState(cached.current);
  const [isloading, setIsLoading] = useState(cached.current.length === 0);
  const [error, setError] = useState(null);
  const [shop, setShop] = useState(DEFAULT_SHOP_CONFIG);

  const load = useCallback(async (signal, fresh = false) => {
    try {
      const res = await api.get("/getitem", { signal, params: fresh ? { _: Date.now() } : undefined }); // `_` bypasses the 30s HTTP cache after admin edits
      const list = Array.isArray(res.data) ? res.data : [];
      setProducts(list);
      setError(null);
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch { /* quota */ }
    } catch (err) {
      if (err.code !== "ERR_CANCELED") setError(err);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    api
      .get("/config", { signal: ctrl.signal })
      .then((r) => r.data?.shipping && setShop({ flatFee: r.data.shipping.flatFee, freeThreshold: r.data.shipping.freeThreshold }))
      .catch(() => {}); // defaults are fine if this fails
    return () => ctrl.abort();
  }, [load]);

  const refetch = useCallback(() => load(undefined, true), [load]);

  const { categories, brands } = useMemo(() => {
    const cats = [];
    const brandSet = new Set();
    for (const p of products) {
      if (p.brand) brandSet.add(p.brand);
      if (!p.category) continue;
      let c = cats.find((x) => sameCategory(x.name, p.category));
      if (!c) cats.push((c = { name: p.category, count: 0, cover: p }));
      c.count++;
    }
    return { categories: cats.sort((a, b) => b.count - a.count), brands: [...brandSet].sort() };
  }, [products]);

  const value = useMemo(
    () => ({ data: { products }, isloading, error, refetch, categories, brands, shop }),
    [products, isloading, error, refetch, categories, brands, shop]
  );
  return <Datacontext.Provider value={value}>{children}</Datacontext.Provider>;
};

export const useCatalog = () => useContext(Datacontext);
export const useShopConfig = () => useContext(Datacontext).shop || DEFAULT_SHOP_CONFIG;
