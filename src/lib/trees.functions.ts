import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  BACKGROUNDS,
  GREETING_MAX,
  LIGHT_COLORS,
  MESSAGE_MAX,
  NAME_MAX,
  OCCASIONS,
  ORNAMENT_COLORS,
  ORNAMENT_KINDS,
  REVEAL_MODES,
  SLOT_COUNT,
  TOPPERS,
  TREE_STYLES,
  decodeTreeMeta,
  ids,
  isBackgroundId,
  isTopper,
  revealDateFor,
  type BackgroundId,
  type LightColor,
  type OrnamentColor,
  type OrnamentKind,
  type Topper,
  type TreeStyle,
} from "./tree-options";
import {
  ORNAMENT_COLUMNS,
  TREE_COLUMNS,
  ownerKeyMatches,
  randomId,
  rateLimited,
  serverDb,
  sha256Hex,
  suggestWishText,
} from "./trees.server";

const slugSchema = z.string().regex(/^[a-z0-9]{10}$/);
const ownerKeySchema = z.string().regex(/^[a-z0-9]{32}$/);
const nameSchema = z.string().trim().min(1).max(NAME_MAX);
const TOO_FAST = "Too many requests. Please wait a minute and try again.";

export type PublicOrnament = {
  id: string;
  slot: number;
  kind: OrnamentKind;
  color: OrnamentColor;
  fromName: string;
  createdAt: string;
};

export type PublicTree = {
  slug: string;
  ownerName: string;
  treeStyle: TreeStyle;
  topper: Topper;
  background: BackgroundId;
  lightColor: LightColor;
  greeting: string;
  revealAt: string;
  ornaments: PublicOrnament[];
};

export const createTree = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        ownerName: nameSchema,
        treeStyle: z.enum(ids(TREE_STYLES)),
        topper: z.enum(ids(TOPPERS)),
        background: z.enum(ids(BACKGROUNDS)),
        lightColor: z.enum(ids(LIGHT_COLORS)),
        greeting: z.string().trim().max(GREETING_MAX),
        revealMode: z.enum(ids(REVEAL_MODES)),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    if (rateLimited("createTree")) return { ok: false as const, error: TOO_FAST };
    const slug = randomId(10);
    const ownerKey = randomId(32);
    const { error } = await serverDb()
      .from("trees")
      .insert({
        slug,
        owner_key_hash: await sha256Hex(ownerKey),
        owner_name: data.ownerName,
        tree_style: data.treeStyle,
        topper: data.topper,
        background: data.background,
        light_color: data.lightColor,
        greeting: data.greeting,
        reveal_at: revealDateFor(new Date(), data.revealMode).toISOString(),
      });
    if (error) {
      console.error("createTree failed", error);
      return { ok: false as const, error: "Could not save your tree. Please try again." };
    }
    return { ok: true as const, slug, ownerKey };
  });

export const updateTree = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        slug: slugSchema,
        ownerKey: ownerKeySchema,
        ownerName: nameSchema,
        treeStyle: z.enum(ids(TREE_STYLES)),
        topper: z.enum(ids(TOPPERS)),
        background: z.enum(ids(BACKGROUNDS)),
        lightColor: z.enum(ids(LIGHT_COLORS)),
        greeting: z.string().trim().max(GREETING_MAX),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const db = serverDb();
    const { data: tree } = await db
      .from("trees")
      .select("id, owner_key_hash")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!tree || !(await ownerKeyMatches(tree.owner_key_hash, data.ownerKey))) {
      return { ok: false as const, error: "You do not have permission to edit this tree." };
    }
    const { error } = await db
      .from("trees")
      .update({
        owner_name: data.ownerName,
        tree_style: data.treeStyle,
        topper: data.topper,
        background: data.background,
        light_color: data.lightColor,
        greeting: data.greeting,
      })
      .eq("id", tree.id);
    if (error) {
      console.error("updateTree failed", error);
      return { ok: false as const, error: "Could not update your tree. Please try again." };
    }
    return { ok: true as const, slug: data.slug };
  });

export const getTree = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string() }).parse(d))
  .handler(async ({ data }): Promise<PublicTree | null> => {
    if (!slugSchema.safeParse(data.slug).success) return null;
    const db = serverDb();
    const { data: tree, error } = await db
      .from("trees")
      .select(TREE_COLUMNS)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error("Could not load the tree");
    if (!tree) return null;
    const { data: ornaments, error: ornamentError } = await db
      .from("ornaments")
      .select(ORNAMENT_COLUMNS)
      .eq("tree_id", tree.id)
      .order("created_at", { ascending: true });
    if (ornamentError) throw new Error("Could not load the ornaments");

    // Rows not yet backfilled by migration 0003 still carry the legacy "~bg:tp~" prefix.
    const meta = decodeTreeMeta(tree.greeting, tree.topper);
    const background = isBackgroundId(tree.background) && !/^~[a-z]{2}:[a-z]{2}~/.test(tree.greeting)
      ? tree.background
      : meta.background;
    const topper = isTopper(tree.topper) ? tree.topper : meta.topper;

    return {
      slug: tree.slug,
      ownerName: tree.owner_name,
      treeStyle: tree.tree_style as TreeStyle,
      topper,
      background,
      lightColor: tree.light_color as LightColor,
      greeting: meta.greeting,
      revealAt: tree.reveal_at,
      ornaments: (ornaments ?? []).map((o) => ({
        id: o.id,
        slot: o.slot,
        kind: o.kind as OrnamentKind,
        color: o.color as OrnamentColor,
        fromName: o.from_name,
        createdAt: o.created_at,
      })),
    };
  });

export const addOrnament = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        slug: slugSchema,
        kind: z.enum(ids(ORNAMENT_KINDS)),
        color: z.enum(ids(ORNAMENT_COLORS)),
        fromName: nameSchema,
        message: z.string().trim().min(1).max(MESSAGE_MAX),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    if (rateLimited("addOrnament")) return { ok: false as const, error: TOO_FAST };
    const db = serverDb();
    const { data: tree } = await db.from("trees").select("id").eq("slug", data.slug).maybeSingle();
    if (!tree) return { ok: false as const, error: "This tree no longer exists." };

    for (let attempt = 0; attempt < 4; attempt++) {
      const { data: taken, error: takenError } = await db
        .from("ornaments")
        .select("slot")
        .eq("tree_id", tree.id);
      if (takenError) break;
      const used = new Set((taken ?? []).map((o) => o.slot));
      const free = Array.from({ length: SLOT_COUNT }, (_, i) => i).filter((i) => !used.has(i));
      if (free.length === 0) {
        return { ok: false as const, error: "This tree is full — every branch has an ornament." };
      }
      const slot = free[Math.floor(Math.random() * free.length)] ?? 0;
      const { error } = await db.from("ornaments").insert({
        tree_id: tree.id,
        slot,
        kind: data.kind,
        color: data.color,
        from_name: data.fromName,
        message: data.message,
      });
      if (!error) return { ok: true as const, slot };
      if (error.code !== "23505") {
        console.error("addOrnament failed", error);
        break;
      }
    }
    return { ok: false as const, error: "Could not hang your ornament. Please try again." };
  });

export type Wishes =
  | { owner: false }
  | { owner: true; revealed: boolean; revealAt: string; messages: Record<string, string> };

export const getWishes = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ slug: slugSchema, ownerKey: ownerKeySchema }).parse(d))
  .handler(async ({ data }): Promise<Wishes> => {
    const db = serverDb();
    const { data: tree } = await db
      .from("trees")
      .select("id, owner_key_hash, reveal_at")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!tree || !(await ownerKeyMatches(tree.owner_key_hash, data.ownerKey))) return { owner: false };

    const revealed = Date.now() >= new Date(tree.reveal_at).getTime();
    const messages: Record<string, string> = {};
    if (revealed) {
      const { data: rows } = await db
        .from("ornaments")
        .select("id, message")
        .eq("tree_id", tree.id);
      for (const row of rows ?? []) messages[row.id] = row.message;
    }
    return { owner: true, revealed, revealAt: tree.reveal_at, messages };
  });

export const suggestWish = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        slug: slugSchema,
        occasion: z.enum(ids(OCCASIONS)),
        variation: z.number().int().min(0).max(1000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    if (rateLimited("suggestWish")) return { ok: false as const, error: TOO_FAST };
    const { data: tree } = await serverDb()
      .from("trees")
      .select("owner_name")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!tree) return { ok: false as const, error: "This tree no longer exists." };
    return suggestWishText({
      ownerName: tree.owner_name,
      occasion: data.occasion,
      variation: data.variation,
    });
  });
