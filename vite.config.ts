import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: process.env.AUDITION_BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: [".ts.net"],
  },
  fmt: {
    ignorePatterns: [
      "src/simulation/catalog.json",
      "public/downloads/isolation/**",
      "public/downloads/tuning/**",
      "README.md",
    ],
  },
  lint: {
    plugins: ["typescript", "react", "jsx-a11y", "unicorn", "oxc"],
    categories: { correctness: "error", suspicious: "error" },
    options: { typeAware: true, typeCheck: true },
    rules: {
      "typescript/no-explicit-any": "error",
      "typescript/no-floating-promises": "error",
      "typescript/no-misused-promises": "error",
      "typescript/consistent-type-imports": "error",
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "error",
      "react/react-in-jsx-scope": "off",
    },
  },
});
