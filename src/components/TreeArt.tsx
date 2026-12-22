import { useId, type CSSProperties } from "react";
import { TOPPER_BASE_Y, TopperShapes } from "@/components/Toppers";
import {
  SLOTS,
  TREE,
  ornamentImage,
  seeded,
  treeImage,
  treeRadius,
  type LightColor,
  type OrnamentColor,
  type OrnamentKind,
  type Topper,
  type TreeStyle,
} from "@/lib/tree-options";
import { cn } from "@/lib/utils";

export type TreeOrnament = {
  id: string;
  slot: number;
  kind: OrnamentKind;
  color: OrnamentColor;
  label: string;
  name?: string;
};

const ORNAMENT_W = 42;
const ORNAMENT_H = 52;

export function OrnamentIcon({
  kind,
  color,
  className,
}: {
  kind: OrnamentKind;
  color: OrnamentColor;
  className?: string;
}) {
  return (
    <img
      src={ornamentImage(kind, color)}
      alt=""
      width={240}
      height={300}
      loading="lazy"
      decoding="async"
      className={cn("h-auto object-contain", className)}
    />
  );
}

const LIGHT_HEX: Record<LightColor, string> = {
  gold: "#FDE68A",
  ivory: "#FFFFFF",
  amber: "#F59E0B",
};

const LIGHTS = (() => {
  const rand = seeded(1225);
  const out: { x: number; y: number; r: number; delay: number; duration: number }[] = [];
  while (out.length < 64) {
    const y = TREE.top + 38 + Math.sqrt(rand()) * (TREE.base - TREE.top - 58);
    const half = treeRadius(y) * 0.86;
    out.push({
      x: Math.round(TREE.cx + (rand() * 2 - 1) * half),
      y: Math.round(y),
      r: 1.4 + rand() * 1.4,
      delay: -rand() * 4,
      duration: 2 + rand() * 2.5,
    });
  }
  return out;
})();

const SPARKLE_SWIRL = [
  { x: 196, y: 80, s: 1.0, d: 0 },
  { x: 224, y: 120, s: 0.75, d: -0.5 },
  { x: 170, y: 158, s: 0.9, d: -1.1 },
  { x: 248, y: 205, s: 0.8, d: -1.8 },
  { x: 142, y: 256, s: 1.0, d: -0.8 },
  { x: 274, y: 315, s: 0.9, d: -1.4 },
  { x: 112, y: 368, s: 0.85, d: -2.0 },
  { x: 306, y: 405, s: 1.05, d: -0.3 },
  { x: 262, y: 432, s: 0.75, d: -1.6 },
];

export function TreeArt({
  treeStyle,
  topper,
  lightColor,
  ornaments = [],
  onSelect,
  selectedId,
  className,
  title,
  highlightTopper = false,
}: {
  treeStyle: TreeStyle;
  topper: Topper;
  lightColor: LightColor;
  ornaments?: TreeOrnament[];
  onSelect?: (id: string) => void;
  selectedId?: string | null;
  className?: string;
  title?: string;
  /** Close-up of the top of the tree with a large topper (used by the topper picker). */
  highlightTopper?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const light = LIGHT_HEX[lightColor];
  const src = treeImage(treeStyle);
  const topperSize = highlightTopper ? 176 : 92;

  return (
    <div className={cn("w-full select-none", className)}>
      <svg
        viewBox={highlightTopper ? "20 -135 360 375" : "0 0 400 525"}
        className={cn("h-auto w-full", highlightTopper ? "overflow-hidden" : "overflow-visible")}
        style={highlightTopper ? { maskImage: "linear-gradient(to bottom, #000 68%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, #000 68%, transparent 100%)" } : undefined}
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <defs>
          <filter id={id("topper-shadow")} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.45" />
          </filter>
          <radialGradient id={id("aura")}>
            <stop offset="0" stopColor={light} stopOpacity="0.34" />
            <stop offset="0.6" stopColor={light} stopOpacity="0.08" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id("topper-glow")}>
            <stop offset="0" stopColor="#FEF08A" stopOpacity="0.88" />
            <stop offset="0.45" stopColor="#FBBF24" stopOpacity="0.35" />
            <stop offset="1" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id("bulb")}>
            <stop offset="0" stopColor={light} stopOpacity="1" />
            <stop offset="0.35" stopColor={light} stopOpacity="0.45" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id("shadow")}>
            <stop offset="0" stopColor="#020617" stopOpacity="0.55" />
            <stop offset="0.7" stopColor="#020617" stopOpacity="0.22" />
            <stop offset="1" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id("swirl")} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FDE68A" stopOpacity="0" />
            <stop offset="0.35" stopColor="#FEF08A" stopOpacity="0.85" />
            <stop offset="0.85" stopColor="#FFFBEB" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FDE68A" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx={TREE.cx} cy={476} rx={165} ry={24} fill={`url(#${id("shadow")})`} />


        {/* Warm ambient aura behind the tree */}
        <ellipse cx={TREE.cx} cy={275} rx={210} ry={245} fill={`url(#${id("aura")})`} />

        {/* Realistic tree image */}
        <image
          href={src}
          x={0}
          y={0}
          width={400}
          height={520}
          style={{ filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.4))" }}
        />

        {/* Magical golden sparkle swirl wrapping up the tree */}
        <path
          d="M 218 446 C 350 422, 340 340, 200 315 C 88 294, 96 226, 200 202 C 282 182, 266 130, 198 106 C 174 96, 188 76, 200 60"
          fill="none"
          stroke={`url(#${id("swirl")})`}
          strokeWidth={4.5}
          strokeLinecap="round"
          className="animate-swirl"
        />
        <path
          d="M 218 446 C 350 422, 340 340, 200 315 C 88 294, 96 226, 200 202 C 282 182, 266 130, 198 106 C 174 96, 188 76, 200 60"
          fill="none"
          stroke="#FFFBEB"
          strokeWidth={1.6}
          strokeDasharray="2 9"
          strokeLinecap="round"
          className="animate-swirl-dots"
          opacity={0.95}
        />

        {/* Twinkling fairy lights */}
        <g aria-hidden="true">
          {LIGHTS.map((l, i) => (
            <g
              key={i}
              transform={`translate(${l.x} ${l.y})`}
              className="animate-twinkle"
              style={{ "--twinkle-delay": `${l.delay}s`, "--twinkle-duration": `${l.duration}s` } as CSSProperties}
            >
              <circle r={l.r * 4.4} fill={`url(#${id("bulb")})`} />
              <circle r={l.r * 0.8} fill="#FFFFFF" opacity={0.95} />
            </g>
          ))}
        </g>

        {/* Sparkle stars along swirl */}
        <g aria-hidden="true">
          {SPARKLE_SWIRL.map((sp, i) => (
            <g
              key={i}
              transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`}
              className="animate-twinkle"
              style={{ "--twinkle-delay": `${sp.d}s`, "--twinkle-duration": "2.6s" } as CSSProperties}
            >
              <path d="M0-7 1.6-1.6 7 0 1.6 1.6 0 7-1.6 1.6-7 0-1.6-1.6Z" fill="#FFFBEB" />
            </g>
          ))}
        </g>

        {/* Ornaments */}
        {ornaments.map((o) => {
          const slot = SLOTS[o.slot] ?? SLOTS[0]!;
          const selected = selectedId === o.id;
          return (
            <g key={o.id} transform={`translate(${slot.x} ${slot.y})`}>
              <g
                className={cn("animate-sway", onSelect && "cursor-pointer outline-hidden")}
                style={
                  {
                    "--sway-delay": `${-(o.slot % 7) * 0.6}s`,
                    "--sway-duration": `${4.5 + (o.slot % 5) * 0.5}s`,
                    transformBox: "fill-box",
                    transformOrigin: "50% 0%",
                  } as CSSProperties
                }
                {...(onSelect
                  ? {
                      role: "button",
                      tabIndex: 0,
                      "aria-label": o.label,
                      "aria-pressed": selected,
                      onClick: () => onSelect(o.id),
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect(o.id);
                        }
                      },
                    }
                  : {})}
              >
                <circle cx={0} cy={ORNAMENT_H * 0.56} r={26} fill={`url(#${id("shadow")})`} opacity={0.45} />
                {selected && (
                  <circle
                    cy={ORNAMENT_H * 0.54}
                    r={28}
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}
                <image
                  href={ornamentImage(o.kind, o.color)}
                  x={-ORNAMENT_W / 2}
                  y={0}
                  width={ORNAMENT_W}
                  height={ORNAMENT_H}
                  preserveAspectRatio="xMidYMin meet"
                />
              </g>
              {o.name && (
                <text
                  y={ORNAMENT_H + 10}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={700}
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  className="pointer-events-none"
                  aria-hidden="true"
                >
                  {o.name.length > 11 ? `${o.name.slice(0, 10)}…` : o.name}
                </text>
              )}
            </g>
          );
        })}


        {/* Tree topper: drawn on a 100-unit canvas whose bottom-centre rests on the tip of the tree */}
        <g transform={`translate(${TREE.cx} ${TREE.top + 7})`}>
          <circle
            cy={-topperSize * 0.45}
            r={topperSize * (highlightTopper ? 0.68 : 0.72)}
            fill={`url(#${id("topper-glow")})`}
            className="animate-glow"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
          <g
            transform={`translate(${-topperSize / 2} ${-(topperSize * TOPPER_BASE_Y) / 100}) scale(${topperSize / 100})`}
            filter={`url(#${id("topper-shadow")})`}
          >
            <TopperShapes topper={topper} uid={id("tp")} />
          </g>
        </g>
      </svg>

    </div>
  );
}
