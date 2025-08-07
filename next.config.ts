import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  devIndicators: {
    buildActivity: false
  },
  allowedDevOrigins: ["https://6000-firebase-studio-1754233435508.cluster-ux5mmlia3zhhask7riihruxydo.cloudworkstations.dev"]
};

export default nextConfig;
