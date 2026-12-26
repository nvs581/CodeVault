import { describe, expect, it } from "vitest";
import { calculateCssStats, formatBytes } from "@/lib/utils/cn";
import {
  SUPPORTED_LANGUAGES,
  buildDefaultCategories,
  getLanguageConfig,
} from "@/config/languages";

describe("formatBytes", () => {
  it("formats zero and small byte values", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
  });

  it("formats kilobytes accurately", () => {
    expect(formatBytes(1024)).toBe("1.00 KB");
    expect(formatBytes(1536)).toBe("1.50 KB");
  });
});

describe("calculateCssStats", () => {
  it("calculates saved bytes and percentage for compression", () => {
    const original = ".btn { color: #ffffff; padding: 10px 20px; }";
    const processed = ".btn{color:#fff;padding:10px 20px}";
    const stats = calculateCssStats(original, processed);

    expect(stats.originalBytes).toBeGreaterThan(stats.processedBytes);
    expect(stats.savedBytes).toBe(stats.originalBytes - stats.processedBytes);
    expect(stats.savedPercent).toBeGreaterThan(0);
  });

  it("handles empty original input safely", () => {
    const stats = calculateCssStats("", "");
    expect(stats.originalBytes).toBe(0);
    expect(stats.savedPercent).toBe(0);
  });
});

describe("languages config", () => {
  it("includes the 10 initial supported languages", () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(10);
    expect(getLanguageConfig("typescript").label).toBe("TypeScript");
  });

  it("generates default categories for all supported languages", () => {
    const categories = buildDefaultCategories();
    expect(categories.length).toBeGreaterThan(20);
    expect(categories.every((c) => !c.isCustom)).toBe(true);
  });
});
