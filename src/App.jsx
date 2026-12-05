import { lazy } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import Root from "./components/layout/Root";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/admin/AdminLayout";
import { RouteError } from "./components/ErrorBoundary";
import { RequireAdmin, RequireAuth } from "./components/RequireAuth";

// Route-level code splitting: each page is downloaded only when visited.
const Home = lazy(() => import("./pages/Home"));
const Shop = lazy(() => import("./pages/Shop"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Account = lazy(() => import("./pages/Account"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const LegacyProductsRedirect = lazy(() => import("./pages/Shop").then((m) => ({ default: m.LegacyProductsRedirect })));

const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("./pages/admin/Products"));
const ProductEdit = lazy(() => import("./pages/admin/ProductEdit"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const Inbox = lazy(() => import("./pages/admin/Inbox"));

// Created ONCE at module level. (Previously it was created inside <App/>, so the whole router was rebuilt on every cart change.)
const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },
          { path: "shop", element: <Shop /> },
          { path: "products", element: <LegacyProductsRedirect /> }, // old URL kept alive
          { path: "product/:id", element: <ProductDetail /> },
          { path: "cart", element: <Cart /> },
          { path: "login", element: <Auth /> },
          { path: "reset-password", element: <ResetPassword /> },
          { path: "shipping", element: <RequireAuth><Checkout /></RequireAuth> },
          { path: "checkout", element: <Navigate to="/shipping" replace /> },
          { path: "account", element: <RequireAuth><Account /></RequireAuth> },
          { path: "wishlist", element: <Wishlist /> },
          { path: "contact", element: <Contact /> },
          { path: "*", element: <NotFound /> },
        ],
      },
      {
        path: "admin",
        element: <RequireAdmin><AdminLayout /></RequireAdmin>,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "products", element: <AdminProducts /> },
          { path: "products/new", element: <ProductEdit /> },
          { path: "products/:id/edit", element: <ProductEdit /> },
          { path: "orders", element: <AdminOrders /> },
          { path: "inbox", element: <Inbox /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
