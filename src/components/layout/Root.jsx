import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import CartSync from "../../context/CartSync";

/** Scroll to top on navigation (not on filter/query changes), or to #anchor when present. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 120);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

export default function Root() {
  return (
    <>
      <ScrollManager />
      <CartSync />
      <Outlet />
      <ToastContainer position="bottom-center" hideProgressBar closeButton={false} autoClose={2600} toastClassName="nm-toast" limit={3} />
    </>
  );
}
