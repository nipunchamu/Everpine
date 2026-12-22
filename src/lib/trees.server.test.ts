import { describe, expect, it } from "vitest";
import { LIMITS, ownerKeyMatches, rateLimited, safeEqual, sha256Hex } from "./trees.server";

describe("safeEqual", () => {
  it("compares correctly", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("", "")).toBe(true);
  });
});

describe("ownerKeyMatches", () => {
  it("accepts the right key only", async () => {
    const key = "a".repeat(32);
    const hash = await sha256Hex(key);
    expect(await ownerKeyMatches(hash, key)).toBe(true);
    expect(await ownerKeyMatches(hash, "b".repeat(32))).toBe(false);
  });
});

describe("rateLimited", () => {
  it("blocks after the limit, per IP", () => {
    const { max } = LIMITS.addOrnament;
    for (let i = 0; i < max; i++) expect(rateLimited("addOrnament", "1.1.1.1")).toBe(false);
    expect(rateLimited("addOrnament", "1.1.1.1")).toBe(true);
    expect(rateLimited("addOrnament", "2.2.2.2")).toBe(false);
  });
});
