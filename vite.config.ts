import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // GitHub Pages project site: https://zalven-official.github.io/zalven-official/
  base: process.env.GITHUB_ACTIONS ? "/zalven-official/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  fmt: {
    printWidth: 100,
    sortTailwindcss: { stylesheet: "./src/index.css", functions: ["cn", "cva"] },
    ignorePatterns: ["bun.lock", "dist", ".github", "asset", "README.md", "src/components/ui/**"],
  },
  lint: {
    plugins: ["react", "react-perf", "jsx-a11y", "typescript", "import", "unicorn"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
