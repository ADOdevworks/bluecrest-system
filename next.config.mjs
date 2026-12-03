/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Prevent stylistic ESLint quote warnings from breaking Vercel cloud builds
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Enforce strict TypeScript compilation
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
