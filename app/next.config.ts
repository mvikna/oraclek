import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["*"],
  /* Anciennes adresses « auto-conseil » : renvoyées vers « auto-consultation ». */
  async redirects() {
    return [
      { source: "/auto-conseil", destination: "/auto-consultation", permanent: false },
      { source: "/auto-conseil/:path*", destination: "/auto-consultation/:path*", permanent: false },
    ];
  },
  /* /Consultation (majuscule) rejoint /consultation — géré par un rewrite
     insensible à la casse (les `redirects` de Next ignorent la majuscule et
     boucleraient sur /consultation). */
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/Consultation", destination: "/consultation" },
      ],
      fallback: [],
    };
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
