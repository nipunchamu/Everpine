import { describe, expect, it } from "vitest";
import { SLOT_COUNT, decodeTreeMeta, fitMessage, formatUnlockLabel, revealDateFor } from "./tree-options";

const iso = (d: Date) => d.toISOString();

describe("revealDateFor (unlock = 00:01 AM on 25 Dec, Sri Lanka time)", () => {
  it("'now' mode opens immediately", () => {
    const now = new Date("2026-12-21T10:00:00Z");
    expect(revealDateFor(now, "now")).toBe(now);
  });

  it("unlocks at 00:01 on 25 Dec Sri Lanka time = 18:31 UTC on 24 Dec", () => {
    const now = new Date("2026-12-21T10:00:00Z");
    expect(iso(revealDateFor(now, "christmas"))).toBe("2026-12-24T18:31:00.000Z");
  });

  it("is the same moment for everybody, wherever they are (no time-zone input any more)", () => {
    const a = revealDateFor(new Date("2026-12-01T00:00:00Z"), "christmas");
    const b = revealDateFor(new Date("2026-12-24T12:00:00Z"), "christmas");
    expect(iso(a)).toBe(iso(b));
  });

  it("is still sealed one minute before, and opens at, 00:01", () => {
    const unlock = revealDateFor(new Date("2026-12-21T10:00:00Z"), "christmas").getTime();
    expect(unlock - Date.parse("2026-12-24T18:30:00Z")).toBe(60_000); // 00:00 Sri Lanka is 1 minute earlier
  });

  it("created between 00:00 and 00:01 on 25 Dec: waits for 00:01", () => {
    const now = new Date("2026-12-24T18:30:30Z");
    expect(iso(revealDateFor(now, "christmas"))).toBe("2026-12-24T18:31:00.000Z");
  });

  it("created after 00:01 on 25 Dec (Sri Lanka): opens immediately", () => {
    const now = new Date("2026-12-24T20:00:00Z"); // 01:30 on 25 Dec in Sri Lanka
    expect(revealDateFor(now, "christmas")).toBe(now);
  });

  it("created 26-31 Dec: sealed until NEXT year's 25 Dec (M2)", () => {
    const now = new Date("2026-12-27T10:00:00Z");
    expect(iso(revealDateFor(now, "christmas"))).toBe("2027-12-24T18:31:00.000Z");
  });

  it("uses the Sri Lanka calendar year around New Year", () => {
    // 31 Dec 2026 20:00 UTC is already 1 Jan 2027 in Sri Lanka -> next Christmas is 2027
    expect(iso(revealDateFor(new Date("2026-12-31T20:00:00Z"), "christmas"))).toBe("2027-12-24T18:31:00.000Z");
    // 1 Jan 2027 in Sri Lanka -> still 2027
    expect(iso(revealDateFor(new Date("2027-01-05T00:00:00Z"), "christmas"))).toBe("2027-12-24T18:31:00.000Z");
  });
});

describe("formatUnlockLabel", () => {
  it("always reads the same, whatever the viewer's own time zone", () => {
    expect(formatUnlockLabel("2026-12-24T18:31:00.000Z")).toBe("25 December, 12:01 AM Sri Lanka time");
  });
});

describe("decodeTreeMeta (legacy rows)", () => {
  it("reads and strips the old prefix", () => {
    expect(decodeTreeMeta("~an:sa~Happy holidays!", "star")).toEqual({
      background: "aurora-night",
      topper: "santa",
      greeting: "Happy holidays!",
    });
  });
  it("passes plain greetings through", () => {
    expect(decodeTreeMeta("Hello", "moon")).toEqual({ background: "midnight-pines", topper: "moon", greeting: "Hello" });
  });
});

describe("fitMessage", () => {
  it("collapses whitespace and strips quotes", () => {
    expect(fitMessage('  "Merry   Christmas"  ')).toBe("Merry Christmas");
  });
  it("never exceeds the limit", () => {
    expect(fitMessage("a".repeat(400)).length).toBeLessThanOrEqual(300);
  });
});

it("has 36 ornament slots (matches DB CHECK slot 0..35)", () => {
  expect(SLOT_COUNT).toBe(36);
});
