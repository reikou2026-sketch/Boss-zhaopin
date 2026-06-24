import { mkdtemp, stat } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { prepareCollectorOutputDirectory } from "./playwrightCollect";

describe("prepareCollectorOutputDirectory", () => {
  it("creates the parent directory for the saved Boss search HTML", async () => {
    const tempDir = await mkdtemp(join(tmpdir(), "boss-collector-"));
    const outputPath = join(tempDir, ".local", "boss-search-page.html");

    await prepareCollectorOutputDirectory(outputPath);

    const outputDirectory = await stat(join(tempDir, ".local"));
    expect(outputDirectory.isDirectory()).toBe(true);
  });
});
