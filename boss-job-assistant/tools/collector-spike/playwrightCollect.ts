import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";

const profileDir = ".local/boss-playwright-profile";
const outputPath = ".local/boss-search-page.html";

async function main() {
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: false,
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.goto("https://www.zhipin.com/", { waitUntil: "domcontentloaded" });
  console.log("Log in and navigate to a search result page, then press Enter here.");
  await new Promise<void>((resolve) => process.stdin.once("data", () => resolve()));
  await writeFile(outputPath, await page.content(), "utf8");
  console.log(`Saved current page HTML to ${outputPath}`);
  await context.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
