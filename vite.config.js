import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), "");
  const developmentToken =
    mode === "development" ? environment.VITE_MESTO_TOKEN || "" : "";

  return {
    server: {
      open: true,
    },
    base: "./",
    envPrefix: "APP_",
    define: {
      __MESTO_API_TOKEN__: JSON.stringify(developmentToken),
    },
  };
});
