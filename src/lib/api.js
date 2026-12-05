import axios from "axios";
import { getToken } from "./session";

const baseURL = (import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/+$/, "");
/** e.g. http://localhost:8080 – the server also hosts /images */
export const API_ORIGIN = baseURL.replace(/\/api$/, "");

export const api = axios.create({ baseURL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // A rejected token while we think we're signed in = expired session
    if (err.response?.status === 401 && getToken()) window.dispatchEvent(new Event("nm:auth-expired"));
    return Promise.reject(err);
  }
);

export function errorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === "ERR_NETWORK") return "We can't reach the server. Please check your connection.";
  return fallback;
}
