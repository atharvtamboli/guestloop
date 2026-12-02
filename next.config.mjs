const staticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const config = {
  devIndicators: false,
  ...(staticDemo
    ? { output: "export", basePath, images: { unoptimized: true } }
    : { serverExternalPackages: ["@electric-sql/pglite", "pg"] }),
};
export default config;
