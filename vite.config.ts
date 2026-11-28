import path from "path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkg = JSON.parse(readFileSync(path.resolve(__dirname, "package.json"), "utf8")) as { version: string };
const buildId = new Date().toISOString();

/** Stamps every build so a packaged APK can be traced back to a source revision. */
const buildStamp = () => ({
  name: "nova-build-stamp",
  transformIndexHtml(html: string) {
    return html.replace(
      "</head>",
      `    <meta name="nova-version" content="${pkg.version}" />\n    <meta name="nova-build" content="${buildId}" />\n  </head>`,
    );
  },
});

// https://vite.dev/config/
export default defineConfig({
  // AppMint packages the site into an Android WebView/file-backed origin.
  // Relative URLs are required: root-absolute /assets paths resolve outside
  // the bundled site when it is loaded from the APK.
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile(), buildStamp()],
  define: {
    __NOVA_VERSION__: JSON.stringify(pkg.version),
    __NOVA_BUILD__: JSON.stringify(buildId),
  },
  // Keep the production entry self-contained for AppMint ZIP-to-APK imports.
  // The single-file plugin inlines JS/CSS; this limit also inlines small media
  // assets instead of leaving fragile external references behind.
  build: {
    target: "es2020",
    cssCodeSplit: false,
    assetsInlineLimit: 1024 * 1024,
    sourcemap: false,
    emptyOutDir: true,
  },
  server: { host: '0.0.0.0', port: 3000, strictPort: true, allowedHosts: ['.us3.manus.computer'] },
  preview: { host: '0.0.0.0', port: 3000, strictPort: true },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
