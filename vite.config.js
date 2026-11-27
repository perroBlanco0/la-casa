import { defineConfig } from "vite";
export default defineConfig({
  server: { host: true, allowedHosts: [".app.github.dev"] },
  build: { rollupOptions: { input: { index: "index.html", chat: "chat.html" } } },
});
