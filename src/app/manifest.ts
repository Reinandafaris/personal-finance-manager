import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My Finance", short_name: "Finance", description: "Personal finance manager",
    start_url: "/", display: "standalone", background_color: "#f5f8f6",
    theme_color: "#16764b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }]
  };
}
