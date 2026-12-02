import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgriMarket Africa",
    short_name: "AgriMarket",
    description: "Verified agricultural trade for Africa",
    start_url: "/",
    display: "standalone",
    background_color: "#f2efe6",
    theme_color: "#161a12",
    icons: [],
  };
}
