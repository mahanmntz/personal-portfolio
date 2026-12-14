/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  images: {
    // Keep using the optimized sizes served by the existing image providers.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
      },
      { hostname: "icons.duckduckgo.com" },
      { hostname: "res.cloudinary.com" },
      { hostname: "www.google.com" },
      { hostname: "images.unsplash.com" },
    ],
  },
};

module.exports = nextConfig;
