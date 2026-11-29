const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
];

export default {
  serverExternalPackages: ["better-sqlite3"],
  async headers() {
    return [
      { source: "/secure", headers: security },
      { source: "/api/secure/:path*", headers: security },
    ];
  },
};
