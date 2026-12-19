import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".agent/**",
    ".agents/**",
    ".claude/**",
    ".gemini/**",
    ".hermes/**",
    ".kiro/**",
    ".opencode/**",
    "demo video/**",
    "demo-video-studio/**",
  ]),
]);

export default eslintConfig;
