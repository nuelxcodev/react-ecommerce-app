import { API_ORIGIN } from "./api";

const ABSOLUTE = /^(https?:)?\/\/|^data:|^blob:/i;

export const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#f8f0e9"/><text x="200" y="262" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="64" fill="#ff9b5c">N</text></svg>'
  );

const safeEncode = (p) => {
  try {
    return encodeURI(decodeURI(p)); // never double-encode "%20"
  } catch {
    return encodeURI(p);
  }
};

/**
 * Product images are served over HTTP by the API (GET /images/<file>). The database stores server-relative
 * paths ("/images/p-123.webp"); legacy values such as "images/x.jpg" or "./public/images/x.jpg" are normalised too.
 */
export function assetUrl(path) {
  if (!path) return PLACEHOLDER;
  if (ABSOLUTE.test(path)) return path;
  let p = String(path).trim().replace(/^\.?\//, "").replace(/^public\//, "");
  if (!p.startsWith("/")) p = `/${p}`;
  if (!p.startsWith("/images/")) p = `/images/${p.split("/").pop()}`;
  return API_ORIGIN + safeEncode(p);
}

export const productGallery = (product) =>
  (product?.images?.length ? product.images : [product?.image]).filter(Boolean).map(assetUrl);

export const productImage = (product) => assetUrl(product?.image);
/** Small WebP for grids/cart; falls back to the full image for legacy products. */
export const productThumb = (product) => assetUrl(product?.thumbnail || product?.image);
