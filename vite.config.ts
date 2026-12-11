import react from "@vitejs/plugin-react";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vitest/config";

function fileCompatibleEntry(): Plugin {
  let outputPath = "";
  let gameData = "";
  const dataPath = resolve(process.cwd(), "public/data/english.json");
  const licensesPath = resolve(process.cwd(), "content/licenses.json");
  return {
    name: "file-compatible-entry",
    configResolved(config) {
      outputPath = resolve(config.root, config.build.outDir);
      gameData = readFileSync(dataPath, "utf8");
    },
    configureServer(server) {
      server.middlewares.use("/lang/english/english.json", (_request, response, next) => {
        try {
          response.setHeader("Content-Type", "application/json");
          response.end(readFileSync(dataPath));
        } catch (error) {
          next(error instanceof Error ? error : new Error("Could not read game data."));
        }
      });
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
    closeBundle() {
      const languagePath = resolve(outputPath, "lang/english");
      mkdirSync(languagePath, { recursive: true });
      copyFileSync(dataPath, resolve(languagePath, "english.json"));
      copyFileSync(licensesPath, resolve(outputPath, "licenses.json"));
    },
  };
}

export default defineConfig({
  base: "./",
  publicDir: false,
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
