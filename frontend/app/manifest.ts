import type { MetadataRoute } from "next";

// "Add to Home Screen" opens FinSight full-screen, straight into the dashboard.
// Visitors who aren't signed in are sent on to the login page.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FinSight",
    short_name: "FinSight",
    description: "Track income and expenses, and see where your money goes each month.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#171721",
    theme_color: "#171721",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
