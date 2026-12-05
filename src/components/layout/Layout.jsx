import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { m } from "framer-motion";
import Nav from "./Nav";
import Footer from "./Footer";
import CartDrawer from "../shop/CartDrawer";
import SearchOverlay from "../shop/SearchOverlay";
import PageLoader from "./PageLoader";

export default function Layout() {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <Nav />
      <main id="main" className="min-h-[70vh]">
        <Suspense fallback={<PageLoader />}>
          <m.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
          </m.div>
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
    </>
  );
}
