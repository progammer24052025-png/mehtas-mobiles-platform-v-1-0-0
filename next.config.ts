import type { NextConfig } from "next";
import path from "node:path";
const loaderPath = require.resolve('orchids-visual-edits/loader.js');

// Restarting server to clear cache
const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        '3000-442d5e13-f979-4cce-9103-14a2cb5355bc.orchids.cloud',
        '3000-442d5e13-f979-4cce-9103-14a2cb5355bc.proxy.daytona.works',
        '*.orchids.cloud',
        '*.proxy.daytona.works',
        'localhost:3000',
        'https://3000-442d5e13-f979-4cce-9103-14a2cb5355bc.orchids.cloud',
        'https://3000-442d5e13-f979-4cce-9103-14a2cb5355bc.proxy.daytona.works'
      ]
    }
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
    turbopack: {
      rules: {
        "*.{jsx,tsx}": {
          loaders: [loaderPath]
        }
      }
    },
    async headers() {
      return [
        {
          source: "/(.*)",
            headers: [
              {
                key: "X-Content-Type-Options",
                value: "nosniff",
              },
            {
              key: "Referrer-Policy",
              value: "strict-origin-when-cross-origin",
            },
            {
              key: "Permissions-Policy",
              value: "camera=(), microphone=(), geolocation=(self), browsing-topics=()",
            },
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains; preload",
            },
            {
              key: "X-XSS-Protection",
              value: "1; mode=block",
            },
          ],
        },
      ];
    },
  };

export default nextConfig;
// Orchids restart: 1768045131493
