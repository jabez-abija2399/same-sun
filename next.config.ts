import type { NextConfig } from "next";
export default {
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  headers: async () => [{ source: "/:path*", headers: [
    { key: "X-Frame-Options", value: "DENY" }, { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "no-referrer" }, { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ] }, { source: "/c/:id", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }],
} satisfies NextConfig;
