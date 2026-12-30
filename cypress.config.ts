import { defineConfig } from "cypress";

const BASE_URL = "http://127.0.0.1:3100";

export default defineConfig({
  e2e: {
    baseUrl: BASE_URL,
    specPattern: "cypress/e2e/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    retries: {
      runMode: 1,
      openMode: 0,
    },
    setupNodeEvents(on, config) {
      on("task", {
        async resetDemo() {
          const baseUrl = config.baseUrl ?? BASE_URL;
          const response = await fetch(`${baseUrl}/api/test/reset`, { method: "POST" });
          if (!response.ok) {
            throw new Error(`No se pudo reiniciar la demo: HTTP ${response.status}`);
          }
          return null;
        },
      });
    },
  },
  component: {
    devServer: {
      framework: "next",
      bundler: "webpack",
    },
    specPattern: "cypress/component/**/*.cy.tsx",
    supportFile: "cypress/support/component.ts",
    indexHtmlFile: "cypress/support/component-index.html",
    viewportWidth: 1000,
    viewportHeight: 800,
  },
  screenshotOnRunFailure: true,
});
