import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GNZK — Independent software studio",
    short_name: "GNZK",
    description:
      "Portfolio of GNZK: Antiphon for real-device Android test automation and HYDRA, your own AI hub on hardware you already own.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0A08",
    theme_color: "#0B0A08",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
