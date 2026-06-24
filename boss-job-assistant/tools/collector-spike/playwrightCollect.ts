import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";

const profileDir = ".local/boss-playwright-profile";
const outputPath = ".local/boss-search-page.html";

export async function prepareCollectorOutputDirectory(path: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
}

async function main() {
  await prepareCollectorOutputDirectory(outputPath);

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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
