import { defineConfig } from "cypress";

export default defineConfig({
  allowCypressEnv: false,
  e2e: {
    baseUrl: "http://localhost:3101",
    specPattern: "cypress/portfolio/**/*.cy.ts",
    supportFile: "cypress/support/e2e.ts",
    viewportWidth: 1280,
    viewportHeight: 900,
    video: false,
    screenshotOnRunFailure: true,
    screenshotsFolder: "docs/screenshots",
    setupNodeEvents(on) {
      on("before:browser:launch", (browser, launchOptions) => {
        if (browser.family === "chromium") {
          launchOptions.args.push("--force-device-scale-factor=1");
          launchOptions.args.push("--window-size=1280,987");
        }
        return launchOptions;
      });
    },
  },
});
