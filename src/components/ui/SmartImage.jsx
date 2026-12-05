/* eslint-disable react/prop-types */
import { useState } from "react";
import { PLACEHOLDER } from "../../lib/images";

/** Lazy image with a soft fade-in, graceful fallback and no layout shift (parent controls the aspect ratio). */
export default function SmartImage({ src, alt = "", className = "", eager = false, blend = false, ...rest }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? PLACEHOLDER : src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...(eager ? { fetchpriority: "high" } : {})}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${blend ? "img-blend" : ""} ${className}`}
      {...rest}
    />
  );
}
