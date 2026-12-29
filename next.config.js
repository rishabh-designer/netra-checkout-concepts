const path = require("path");
/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: "export",
  generateEtags: true,
  // Folders `next build` and `next lint` check.
  eslint: { dirs: ["pages", "netra"] },
  trailingSlash: true,
  images: {
    unoptimized: true,
    domains: ["https://images.bimakavach.com"],
    path: "",
    loader: "imgix",
  },
  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "react-select-search$": path.resolve(
        __dirname,
        "node_modules/react-select-search/dist/cjs/index.js"
      ),
    };
    return config;
  },
};

module.exports = nextConfig;
