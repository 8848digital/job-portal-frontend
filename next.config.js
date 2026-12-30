/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // Do not say what the site is built with, and ship no readable source.
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // Read at build time: with PORTAL_URL set, the browser calls /api/portal of this site.
  env: { PORTAL_PROXY: process.env.PORTAL_URL ? "1" : "" },
};

module.exports = nextConfig;
