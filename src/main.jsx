import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary";
import { StoreProvider } from "./context/Store";
import { AuthProvider } from "./context/Auth";
import { DataProvider } from "./context/Data";
import { UIProvider } from "./context/UI";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      {/* LazyMotion + `m` components ship only the animation features we use (smaller bundle); reduced-motion is honoured. */}
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <StoreProvider>
            <AuthProvider>
              <DataProvider>
                <UIProvider>
                  <App />
                </UIProvider>
              </DataProvider>
            </AuthProvider>
          </StoreProvider>
        </MotionConfig>
      </LazyMotion>
    </ErrorBoundary>
  </StrictMode>
);
