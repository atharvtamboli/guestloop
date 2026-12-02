import next from "eslint-config-next/core-web-vitals";
const config = [
  ...next,
  { rules: { "@next/next/no-img-element": "off" } },
  { ignores: ["out/**", ".next/**"] },
];
export default config;
