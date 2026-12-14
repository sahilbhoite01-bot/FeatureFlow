import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const legacy = loadEnv(mode, process.cwd(), "REACT_APP_");
  const legacyApi = legacy.REACT_APP_API_URL;

  return {
    plugins: [react()],
    define: {
      "import.meta.env.LEGACY_API_URL": JSON.stringify(legacyApi || ""),
    },
    server: {
      port: 3000,
      proxy: { "/api": { target: "http://localhost:8080", changeOrigin: true } },
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["./src/setupTests.js"],
      include: ["src/**/*.test.{js,jsx,ts,tsx}"],
    },
  };
});
