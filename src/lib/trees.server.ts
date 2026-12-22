import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { fitMessage, type Occasion } from "./tree-options";

export function serverDb() {
  return supabaseAdmin;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string compare (L3). Works on Node and edge runtimes, no node:crypto needed. */
export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function ownerKeyMatches(storedHash: string, ownerKey: string): Promise<boolean> {
  return safeEqual(storedHash, await sha256Hex(ownerKey));
}

/**
 * Best-effort per-IP rate limit (M1). In-memory, so it is per server instance:
 * it stops casual scripts but is NOT a replacement for a rate-limit rule at your host/CDN.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
export const LIMITS = {
  createTree: { max: 5, windowMs: 10 * 60_000 },
  addOrnament: { max: 10, windowMs: 60_000 },
  suggestWish: { max: 30, windowMs: 60_000 },
} as const;

export function rateLimited(action: keyof typeof LIMITS, ip?: string): boolean {
  const key = `${action}:${ip ?? clientIp()}`;
  const { max, windowMs } = LIMITS[action];
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > max;
}

function clientIp(): string {
  try {
    // Netlify sets this header itself, so visitors cannot fake it.
    return getRequestHeader("x-nf-client-connection-ip") ?? getRequestIP() ?? "unknown";
  } catch {
    return "unknown";
  }
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
export function randomId(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export const TREE_COLUMNS =
  "id, slug, owner_name, tree_style, topper, background, light_color, greeting, reveal_at, created_at" as const;
export const ORNAMENT_COLUMNS = "id, slot, kind, color, from_name, created_at" as const;

const WISH_TEMPLATES: Record<Occasion, readonly string[]> = {
  christmas: [
    "Wishing you a Christmas filled with warm lights, laughter, and unforgettable memories, {name}!",
    "Hope your home glows with joy, cocoa, and everyone you love most this Christmas, {name}.",
    "Sending you sparkle, peace, and a tree full of happy surprises this holiday season!",
    "May this little ornament remind you how bright you make every December, {name}.",
    "Merry Christmas, {name}! Wishing you cosy nights, sweet moments, and lots of cheer.",
    "May your heart be light and your holidays be wrapped in warmth and magic.",
  ],
  newyear: [
    "Cheers to a brand new year packed with adventure, kindness, and big smiles, {name}!",
    "Wishing you 365 bright mornings and dreams coming true in the year ahead.",
    "Here is to leaving worries behind and stepping into a joyful new chapter, {name}!",
    "May the coming year surprise you with wonderful people and proud milestones.",
  ],
  thanks: [
    "Thank you for being such a steady, generous light in my year, {name}. Truly grateful!",
    "So thankful for every laugh, kindness, and moment we shared this year, {name}.",
    "Hanging this ornament to say a heartfelt thank you for everything you do.",
    "You made this year so much brighter just by being in it. Thank you, {name}!",
  ],
  missing: [
    "Wish I could be right beside your tree this Christmas, {name}. Missing you so much!",
    "Sending the biggest holiday hug across the miles — thinking of you today, {name}.",
    "Even far apart, you are always in my favourite Christmas memories, {name}.",
    "Counting down the days until we can celebrate together again. Merry Christmas!",
  ],
};

export function suggestWishText(input: { ownerName: string; occasion: Occasion; variation: number }) {
  const list = WISH_TEMPLATES[input.occasion] ?? WISH_TEMPLATES.christmas;
  const template = list[Math.abs(Math.floor(input.variation)) % list.length] ?? list[0]!;
  const name = input.ownerName.trim() || "friend";
  const message = fitMessage(template.replaceAll("{name}", name));
  return { ok: true as const, message };
}