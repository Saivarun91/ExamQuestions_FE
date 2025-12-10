/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: '/dashboard',
        destination: '/Dashboard',
      },
      {
        source: '/checkout/:provider/:examCode',
        destination: '/Checkout/:provider/:examCode',
      },
    ];
  },
};

export default nextConfig;
