import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";

// Start the home hero request before React mounts the picture element.
// Match EditorialHero's media conditions and AVIF candidates exactly.
if (window.location.pathname === "/") {
  const desktop = window.matchMedia("(min-width: 768px)").matches;
  const stem = desktop ? "hero-road" : "hero-mobile";
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.type = "image/avif";
  preload.imageSrcset = [640, 960, 1280]
    .map((width) => `/images/rentauto/${stem}-${width}.avif ${width}w`)
    .join(", ");
  preload.imageSizes = "100vw";
  preload.setAttribute("fetchpriority", "high");
  document.head.appendChild(preload);
}

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
