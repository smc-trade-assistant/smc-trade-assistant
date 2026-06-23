/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow larger payloads for multi-image (base64) uploads to the API route.
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
