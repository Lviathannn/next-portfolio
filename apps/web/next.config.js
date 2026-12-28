/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@portfolio/types"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
