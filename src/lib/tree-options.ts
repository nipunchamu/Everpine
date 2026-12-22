export const SITE_NAME = "Everpine";
export const CREATOR_NAME = "Nipun Chamuditha";
export const CREATOR_GITHUB = "https://github.com/nipunchamu";

export const BACKGROUNDS = [
  { id: "cozy-room", code: "cr", label: "Cozy Hearth", src: "/media/bg-cozy-room.jpg" },
  { id: "midnight-pines", code: "mp", label: "Midnight Pines", src: "/media/bg-midnight-pines.jpg" },
  { id: "crimson-cabin", code: "cc", label: "Crimson Cabin", src: "/media/bg-crimson-cabin.jpg" },
  { id: "snowy-village", code: "sv", label: "Snowy Village", src: "/media/bg-snowy-village.jpg" },
  { id: "glass-conservatory", code: "gc", label: "Conservatory", src: "/media/bg-glass-conservatory.jpg" },
  { id: "aurora-night", code: "an", label: "Aurora Night", src: "/media/bg-aurora-night.jpg" },
] as const;

export const TREE_STYLES = [
  { id: "evergreen", label: "Evergreen", src: "/media/tree-evergreen.webp" },
  { id: "frosted", label: "Frosted", src: "/media/tree-frosted.webp" },
  { id: "midnight", label: "Midnight", src: "/media/tree-midnight.webp" },
] as const;

export const TOPPERS = [
  { id: "star", code: "st", label: "Star" },
  { id: "santa", code: "sa", label: "Santa Hat" },
  { id: "bow", code: "bo", label: "Velvet Bow" },
  { id: "heart", code: "he", label: "Ruby Heart" },
  { id: "snowflake", code: "sn", label: "Snowflake" },
  { id: "bell", code: "be", label: "Golden Bell" },
  { id: "crown", code: "cr", label: "Crown" },
  { id: "angel", code: "an", label: "Angel" },
  { id: "poinsettia", code: "po", label: "Poinsettia" },
  { id: "moon", code: "mo", label: "Crescent Moon" },
  { id: "northstar", code: "ns", label: "North Star" },
  { id: "snowglobe", code: "sg", label: "Snow Globe" },
] as const;

export const LIGHT_COLORS = [
  { id: "gold", label: "Champagne Gold" },
  { id: "ivory", label: "Snow White" },
  { id: "amber", label: "Candle Amber" },
] as const;

export const ORNAMENT_KINDS = [
  { id: "bauble", label: "Bauble" },
  { id: "star", label: "Star" },
  { id: "bell", label: "Bell" },
  { id: "heart", label: "Heart" },
  { id: "snowflake", label: "Snowflake" },
  { id: "gift", label: "Gift" },
] as const;

export const ORNAMENT_COLORS = [
  { id: "gold", label: "Gold" },
  { id: "ivory", label: "Ivory" },
  { id: "emerald", label: "Emerald" },
  { id: "berry", label: "Berry" },
] as const;

export const REVEAL_MODES = [
  { id: "christmas", label: "Christmas morning", note: "Sealed until 12:01 AM on 25 December (Sri Lanka time)." },
  { id: "now", label: "Open anytime", note: "Read wishes as they arrive." },
] as const;

export const OCCASIONS = [
  { id: "christmas", label: "Christmas" },
  { id: "newyear", label: "New Year" },
  { id: "thanks", label: "Thank you" },
  { id: "missing", label: "Missing you" },
] as const;

export type BackgroundId = (typeof BACKGROUNDS)[number]["id"];
export type TreeStyle = (typeof TREE_STYLES)[number]["id"];
export type Topper = (typeof TOPPERS)[number]["id"];
export type LightColor = (typeof LIGHT_COLORS)[number]["id"];
export type OrnamentKind = (typeof ORNAMENT_KINDS)[number]["id"];
export type OrnamentColor = (typeof ORNAMENT_COLORS)[number]["id"];
export type RevealMode = (typeof REVEAL_MODES)[number]["id"];
export type Occasion = (typeof OCCASIONS)[number]["id"];

export const ids = <T extends readonly { id: string }[]>(list: T) =>
  list.map((o) => o.id) as [T[number]["id"], ...T[number]["id"][]];

export const backgroundById = (id: string) =>
  BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[1];

export const treeImage = (style: TreeStyle): string =>
  TREE_STYLES.find((t) => t.id === style)?.src ?? "/media/tree-evergreen.webp";

export const ornamentImage = (kind: OrnamentKind, color: OrnamentColor): string =>
  `/media/orn-${kind}-${color}.webp`;

export const isBackgroundId = (v: string): v is BackgroundId => BACKGROUNDS.some((b) => b.id === v);
export const isTopper = (v: string): v is Topper => TOPPERS.some((t) => t.id === v);

export const NAME_MAX = 30;
export const GREETING_MAX = 140;
export const MESSAGE_MAX = 300;

/**
 * Legacy format: trees created before migration 0003 stored background + topper as a
 * "~mp:sa~" prefix inside greeting. Migration 0003 moves them into real columns;
 * decodeTreeMeta is kept only to read any row that was not backfilled.
 */
export function decodeTreeMeta(
  rawGreeting: string,
  fallbackTopper: string,
): { background: BackgroundId; topper: Topper; greeting: string } {
  const match = /^~([a-z]{2}):([a-z]{2})~([\s\S]*)$/.exec(rawGreeting);
  if (match) {
    const [, bgCode, topCode, rest] = match;
    const bg = BACKGROUNDS.find((b) => b.code === bgCode)?.id ?? "midnight-pines";
    const top = TOPPERS.find((t) => t.code === topCode)?.id ?? (fallbackTopper as Topper);
    return { background: bg, topper: top, greeting: (rest ?? "").trim() };
  }
  const safeTop: Topper = TOPPERS.some((t) => t.id === fallbackTopper)
    ? (fallbackTopper as Topper)
    : "star";
  return { background: "midnight-pines", topper: safeTop, greeting: rawGreeting.trim() };
}

/** Tree drawing coordinate system (viewBox 0 0 400 520). */
export const TREE = { cx: 200, top: 64, base: 462, halfWidth: 158 } as const;

export const treeRadius = (y: number) =>
  (TREE.halfWidth * (y - TREE.top)) / (TREE.base - TREE.top);

/** Deterministic PRNG (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 36 visible front-facing ornament slots nicely balanced across the fir boughs. */
const SLOT_ROWS: readonly (readonly [number, number])[] = [
  [145, 2],
  [192, 3],
  [238, 4],
  [284, 5],
  [330, 6],
  [376, 7],
  [422, 9],
];

export const SLOTS: readonly { x: number; y: number }[] = (() => {
  const rand = seeded(2512);
  const out: { x: number; y: number }[] = [];
  SLOT_ROWS.forEach(([rowY, count], row) => {
    const spread = treeRadius(rowY) * 0.82;
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const offset = row % 2 === 0 ? 0 : (rand() - 0.5) * 6;
      out.push({
        x: Math.round(TREE.cx + frac * spread + (rand() - 0.5) * 10 + offset),
        y: Math.round(rowY + (rand() - 0.5) * 10),
      });
    }
  });
  return out;
})();

export const SLOT_COUNT = SLOTS.length;

const DAY_MS = 86_400_000;

/** Wishes unlock on Sri Lanka time (UTC+5:30, no daylight saving), for every tree, wherever it was made. */
export const UNLOCK_TZ = "Asia/Colombo";
const UNLOCK_OFFSET_MS = 330 * 60_000;

/**
 * "christmas" mode: the wishes unlock at 00:01 AM on 25 December, Sri Lanka time.
 * Created after that moment on 25 Dec -> open now. Created 26-31 Dec -> sealed until next year's 25 Dec.
 */
export function revealDateFor(now: Date, mode: RevealMode): Date {
  if (mode === "now") return now;
  const year = new Date(now.getTime() + UNLOCK_OFFSET_MS).getUTCFullYear();
  const christmasOf = (y: number) => new Date(Date.UTC(y, 11, 25, 0, 1) - UNLOCK_OFFSET_MS);
  const thisYear = christmasOf(year);
  if (now.getTime() < thisYear.getTime()) return thisYear;
  if (now.getTime() < thisYear.getTime() + DAY_MS) return now;
  return christmasOf(year + 1);
}

/** e.g. "25 December, 12:01 AM Sri Lanka time", the same text for every viewer in the world. */
export function formatUnlockLabel(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { timeZone: UNLOCK_TZ, day: "numeric", month: "long" });
  const time = d
    .toLocaleTimeString("en-US", { timeZone: UNLOCK_TZ, hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\u202f/g, " ");
  return `${day}, ${time} Sri Lanka time`;
}

export function fitMessage(raw: string, max = MESSAGE_MAX): string {
  const text = raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“”'‘’]+|["“”'‘’]+$/g, "")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > max * 0.4 ? cut.slice(0, end + 1) : `${cut.slice(0, max - 1).trimEnd()}…`;
}

const OWNER_STORAGE_KEY = "everpine:owner-keys";

function readAllOwnerKeys(): Record<string, string> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(OWNER_STORAGE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function readOwnerKey(slug: string): string | null {
  const value = readAllOwnerKeys()[slug];
  return typeof value === "string" ? value : null;
}

export function saveOwnerKey(slug: string, key: string) {
  try {
    localStorage.setItem(OWNER_STORAGE_KEY, JSON.stringify({ ...readAllOwnerKeys(), [slug]: key }));
  } catch {
    // Private browsing can block storage; the private link still works.
  }
}
