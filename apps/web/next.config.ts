import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Only frame-ancestors: a full CSP would need nonces for scripts, styles, fonts
// and Supabase, and could break the site if one source is missed.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // HTTPS only in production; localhost runs on plain http.
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  partialPrefetching: true,
  // Development only: also allow 127.0.0.1 (used when testing the shop and the
  // dashboard side by side, since localhost cookies are shared across ports),
  // and phones/tablets on the same home Wi-Fi (http://<this PC's 192.168.x.x>:3000).
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "*.trycloudflare.com"], // trycloudflare: temporary share links
  images: {
    // Only images from this project's public Storage bucket.
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)] : [],
    // Local Supabase runs on 127.0.0.1: allow private IPs in development, or in a production build on this PC
    // whose Supabase is local (the share link). Never on real hosting, where Supabase is a public https address.
    dangerouslyAllowLocalIP:
      process.env.NODE_ENV !== "production" || /^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(supabaseUrl ?? ""),
    formats: ["image/avif", "image/webp"],
    // 90 for food photos (the default 75 smooths away crumb, sesame and sauce detail).
    qualities: [75, 90],
    // 31 days: uploads get new file names, so a long cache is safe.
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
