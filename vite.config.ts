import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

function fileCompatibleEntry() {
  let outputPath = "";
  let gameData = "";
  return {
    name: "file-compatible-entry",
    configResolved(config: { root: string; build: { outDir: string } }) {
      outputPath = resolve(config.root, config.build.outDir);
      gameData = readFileSync(resolve(config.root, "public/data/english.json"), "utf8");
    },
    transformIndexHtml(html: string) {
      const dataTag = `<script>window.__PICK_OR_IGNORE_DATA__=${JSON.stringify(JSON.parse(gameData))}</script>`;
      return html.replace("</head>", `${dataTag}</head>`);
    },
    writeBundle() {
      const htmlPath = resolve(outputPath, "index.html");
      const html = readFileSync(htmlPath, "utf8");
      const standalone = html.replace(
        /<script\b(?=[^>]*\btype="module")[^>]*\bsrc="([^"]+)"[^>]*><\/script>/,
        (_tag: string, source: string) => `<script defer src="${source}"></script>`,
      );
      if (standalone === html) throw new Error("Could not create a file-compatible entry point.");
      writeFileSync(htmlPath, standalone);
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), fileCompatibleEntry()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        format: "iife",
        name: "PickOrIgnore",
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
  },
});
