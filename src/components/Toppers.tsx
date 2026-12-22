import { useId } from "react";
import type { Topper } from "@/lib/tree-options";

/**
 * The 12 tree toppers, drawn as one matching glossy set.
 *
 * Every topper lives on the same 100 x 100 canvas, lit from the top-left, and is drawn so that
 * the point where it meets the tree is the bottom-centre (50, TOPPER_BASE_Y). TreeArt puts that
 * point exactly on the tip of the tree, so every topper sits on every tree the same way.
 */
export const TOPPER_BASE_Y = 90;

type Pt = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const n1 = (n: number) => n.toFixed(1);
const pts = (list: Pt[]) => list.map((p) => `${n1(p[0])} ${n1(p[1])}`).join(" ");

function starPoints(cx: number, cy: number, outer: number, inner: number, points = 5): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = rad(-90 + i * (180 / points));
    const r = i % 2 === 0 ? outer : inner;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

/** A pointed petal / leaf that starts at the origin and points straight up. */
const PETAL = "M0 0C9.5 -9 12.5 -25 0 -41C-12.5 -25 -9.5 -9 0 0Z";

export function TopperShapes({ topper, uid }: { topper: Topper; uid: string }) {
  const g = (name: string) => `${uid}-${name}`;
  const u = (name: string) => `url(#${g(name)})`;

  switch (topper) {
    case "star": {
      const P = starPoints(50, 50, 41, 21.5);
      const facets = P.map((_, i) => i)
        .filter((i) => i % 2 === 0)
        .map((i) => {
          const left = P[(i + 9) % 10]!;
          const right = P[(i + 1) % 10]!;
          const tip = P[i]!;
          return (
            <g key={i}>
              <polygon points={pts([[50, 50], left, tip])} fill="#FFFFFF" opacity={0.3} />
              <polygon points={pts([[50, 50], tip, right])} fill="#B45309" opacity={0.2} />
            </g>
          );
        });
      return (
        <>
          <defs>
            <radialGradient id={g("fill")} cx="0.38" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#FFF8BF" />
              <stop offset="0.38" stopColor="#FFD84A" />
              <stop offset="0.78" stopColor="#F5A200" />
              <stop offset="1" stopColor="#D98100" />
            </radialGradient>
          </defs>
          <polygon points={pts(P)} fill="#D98100" stroke="#D98100" strokeWidth={11} strokeLinejoin="round" />
          <polygon points={pts(P)} fill={u("fill")} stroke={u("fill")} strokeWidth={7} strokeLinejoin="round" />
          {facets}
          <ellipse cx={37} cy={26} rx={7} ry={3.4} transform="rotate(-38 37 26)" fill="#FFFFFF" opacity={0.7} />
          <ellipse cx={34.5} cy={57} rx={5} ry={3.1} fill="#FF7A7A" opacity={0.5} />
          <ellipse cx={65.5} cy={57} rx={5} ry={3.1} fill="#FF7A7A" opacity={0.5} />
          <ellipse cx={42.5} cy={50} rx={3} ry={4} fill="#4A2204" />
          <ellipse cx={57.5} cy={50} rx={3} ry={4} fill="#4A2204" />
          <circle cx={43.4} cy={48.4} r={1.1} fill="#FFFFFF" />
          <circle cx={58.4} cy={48.4} r={1.1} fill="#FFFFFF" />
          <path d="M44.5 58q5.5 5.2 11 0" fill="none" stroke="#4A2204" strokeWidth={2.4} strokeLinecap="round" />
        </>
      );
    }

    case "santa":
      return (
        <>
          <defs>
            <radialGradient id={g("red")} cx="0.35" cy="0.25" r="0.95">
              <stop offset="0" stopColor="#FF7A74" />
              <stop offset="0.45" stopColor="#E02B2B" />
              <stop offset="1" stopColor="#8F1212" />
            </radialGradient>
            <radialGradient id={g("fur")} cx="0.4" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.65" stopColor="#F1F5FA" />
              <stop offset="1" stopColor="#CBD5E3" />
            </radialGradient>
          </defs>
          <path
            d="M20 78C20 45 35 17 60 15C77 14 89 26 88 43C82 35 71 36 68 47C65 59 71 69 81 78Z"
            fill={u("red")}
            stroke="#7F1010"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M27 72C28 48 38 28 54 21" fill="none" stroke="#FFB1AB" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
          <path d="M60 30C70 32 77 40 79 52" fill="none" stroke="#7F1010" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
          <g fill={u("fur")} stroke="#B9C5D6" strokeWidth={1.6}>
            <rect x={11} y={70} width={78} height={20} rx={10} />
            <circle cx={20} cy={72} r={8} />
            <circle cx={36} cy={69.5} r={8.6} />
            <circle cx={53} cy={69} r={9} />
            <circle cx={70} cy={69.5} r={8.6} />
            <circle cx={81} cy={73} r={7.5} />
          </g>
          <rect x={11} y={70} width={78} height={20} rx={10} fill={u("fur")} />
          <ellipse cx={50} cy={86} rx={32} ry={2.6} fill="#9FB0C7" opacity={0.28} />
          <g fill={u("fur")} stroke="#B9C5D6" strokeWidth={1.6}>
            <circle cx={87} cy={48} r={11.5} />
            <circle cx={80} cy={44} r={5.5} />
            <circle cx={94} cy={52} r={4.8} />
            <circle cx={83} cy={57} r={5.5} />
          </g>
          <circle cx={87} cy={48} r={10} fill={u("fur")} />
          <ellipse cx={83.5} cy={44} rx={4} ry={2.4} fill="#FFFFFF" opacity={0.9} />
        </>
      );

    case "bow":
      return (
        <>
          <defs>
            <linearGradient id={g("satin")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FF6B6B" />
              <stop offset="0.5" stopColor="#D91E2E" />
              <stop offset="1" stopColor="#8E0F1D" />
            </linearGradient>
            <linearGradient id={g("satin2")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#C21627" />
              <stop offset="1" stopColor="#6E0A16" />
            </linearGradient>
          </defs>
          <path d="M43 56 27 90 38 85 45 93 53 58Z" fill={u("satin2")} stroke="#5E0813" strokeWidth={2} strokeLinejoin="round" />
          <path d="M57 56 73 90 62 85 55 93 47 58Z" fill={u("satin2")} stroke="#5E0813" strokeWidth={2} strokeLinejoin="round" />
          <path d="M45 48C30 24 7 30 9 50C11 68 34 66 45 54Z" fill={u("satin")} stroke="#6E0A16" strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M55 48C70 24 93 30 91 50C89 68 66 66 55 54Z" fill={u("satin")} stroke="#6E0A16" strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M43 50C33 40 21 41 20 50C20 58 33 58 43 53Z" fill="#A11221" opacity={0.65} />
          <path d="M57 50C67 40 79 41 80 50C80 58 67 58 57 53Z" fill="#A11221" opacity={0.65} />
          <path d="M16 40C23 33 33 34 40 41" fill="none" stroke="#FFC2C2" strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
          <path d="M84 40C77 33 67 34 60 41" fill="none" stroke="#FFC2C2" strokeWidth={2.6} strokeLinecap="round" opacity={0.45} />
          <rect x={41} y={40} width={18} height={20} rx={7} fill={u("satin")} stroke="#6E0A16" strokeWidth={2.2} />
          <path d="M45 44C48 42 52 42 55 44" fill="none" stroke="#FFD0D0" strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
        </>
      );

    case "heart":
      return (
        <>
          <defs>
            <linearGradient id={g("ruby")} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor="#FF8FA0" />
              <stop offset="0.38" stopColor="#E3123E" />
              <stop offset="1" stopColor="#7A0A26" />
            </linearGradient>
          </defs>
          <path
            d="M50 88C50 88 12 64 12 36C12 22 22 13 33 13C41 13 47 18 50 24C53 18 59 13 67 13C78 13 88 22 88 36C88 64 50 88 50 88Z"
            fill={u("ruby")}
            stroke="#6B0820"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path d="M50 24C47 18 41 13 33 13C28 13 24 15 21 18L50 40Z" fill="#FFFFFF" opacity={0.22} />
          <path d="M50 40 21 18C15 24 12 30 12 36 12 50 22 62 34 72Z" fill="#FFFFFF" opacity={0.1} />
          <path d="M50 40 88 36C88 22 78 13 67 13C59 13 53 18 50 24Z" fill="#7A0A26" opacity={0.18} />
          <path d="M50 40 34 72C40 78 46 83 50 88 54 83 62 78 70 72L88 36Z" fill="#4C0517" opacity={0.2} />
          <path d="M22 30C22 24 27 20 33 20" fill="none" stroke="#FFFFFF" strokeWidth={4.2} strokeLinecap="round" opacity={0.85} />
          <circle cx={26} cy={37} r={2.1} fill="#FFFFFF" opacity={0.8} />
        </>
      );

    case "snowflake": {
      const arms = [0, 60, 120, 180, 240, 300];
      const arm = (
        <g fill="none" strokeLinecap="round">
          <path d="M50 50V9M50 30l-9-9M50 30l9-9M50 20l-6-6M50 20l6-6" />
        </g>
      );
      return (
        <>
          <defs>
            <linearGradient id={g("ice")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.5" stopColor="#BFE6FF" />
              <stop offset="1" stopColor="#5DA9E8" />
            </linearGradient>
            <radialGradient id={g("gem")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#7DBDF0" />
            </radialGradient>
          </defs>
          <circle cx={50} cy={50} r={40} fill="#BFE6FF" opacity={0.18} />
          <g stroke="#3E86CC" strokeWidth={9.5} opacity={0.9}>
            {arms.map((a) => (
              <g key={a} transform={`rotate(${a} 50 50)`}>
                {arm}
              </g>
            ))}
          </g>
          <g stroke={u("ice")} strokeWidth={6.2}>
            {arms.map((a) => (
              <g key={a} transform={`rotate(${a} 50 50)`}>
                {arm}
              </g>
            ))}
          </g>
          <g stroke="#FFFFFF" strokeWidth={1.8} opacity={0.85}>
            {arms.map((a) => (
              <g key={a} transform={`rotate(${a} 50 50)`}>
                <path d="M49 46V14" fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
          <polygon
            points={pts(starPoints(50, 50, 8.5, 8.5, 3).map(([x, y]) => [x, y] as Pt))}
            fill={u("gem")}
            stroke="#3E86CC"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <circle cx={50} cy={50} r={6.6} fill={u("gem")} stroke="#3E86CC" strokeWidth={2} />
          <circle cx={48} cy={48} r={2} fill="#FFFFFF" />
        </>
      );
    }

    case "bell":
      return (
        <>
          <defs>
            <linearGradient id={g("gold")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#B26A05" />
              <stop offset="0.24" stopColor="#F2B73A" />
              <stop offset="0.42" stopColor="#FFF0B0" />
              <stop offset="0.66" stopColor="#F0B02E" />
              <stop offset="1" stopColor="#A75F03" />
            </linearGradient>
            <radialGradient id={g("ball")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFF3BD" />
              <stop offset="1" stopColor="#C7800C" />
            </radialGradient>
          </defs>
          <path d="M50 14C38 14 33 28 32 46C31 60 25 68 15 75C15 78 17 80 20 80H80C83 80 85 78 85 75C75 68 69 60 68 46C67 28 62 14 50 14Z" fill={u("gold")} stroke="#8E5304" strokeWidth={2.4} strokeLinejoin="round" />
          <rect x={14} y={74} width={72} height={10} rx={5} fill={u("gold")} stroke="#8E5304" strokeWidth={2.2} />
          <path d="M40 24C37 33 37 42 37 52" fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeLinecap="round" opacity={0.65} />
          <circle cx={50} cy={89} r={5.6} fill={u("ball")} stroke="#8E5304" strokeWidth={2} />
          <circle cx={50} cy={11} r={5.2} fill="none" stroke="#8E5304" strokeWidth={3.4} />
          <circle cx={50} cy={11} r={5.2} fill="none" stroke="#F4BE45" strokeWidth={1.6} />
          <path d="M50 27C41 22 34 20 35 28C36 34 44 32 50 27C56 32 64 34 65 28C66 20 59 22 50 27Z" fill="#D5192F" stroke="#7E0B18" strokeWidth={1.8} strokeLinejoin="round" />
          <circle cx={50} cy={28} r={3.4} fill="#E83A4B" stroke="#7E0B18" strokeWidth={1.6} />
        </>
      );

    case "crown": {
      const tips: Pt[] = [
        [11, 30],
        [30, 20],
        [50, 12],
        [70, 20],
        [89, 30],
      ];
      return (
        <>
          <defs>
            <linearGradient id={g("gold")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF0A8" />
              <stop offset="0.45" stopColor="#F6B92B" />
              <stop offset="1" stopColor="#B86A04" />
            </linearGradient>
            <radialGradient id={g("ruby")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FF9AA8" />
              <stop offset="1" stopColor="#B80F2E" />
            </radialGradient>
            <radialGradient id={g("sapphire")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#A9D3FF" />
              <stop offset="1" stopColor="#1F5FB8" />
            </radialGradient>
            <radialGradient id={g("emerald")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#9BF0C0" />
              <stop offset="1" stopColor="#0F8A4F" />
            </radialGradient>
          </defs>
          <path
            d="M13 84L9 30L22 50L30 20L41 47L50 12L59 47L70 20L78 50L91 30L87 84Z"
            fill={u("gold")}
            stroke="#8E5304"
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path d="M22 50 30 20 41 47 50 12 59 47 70 20 78 50" fill="none" stroke="#FFF6C8" strokeWidth={1.8} strokeLinejoin="round" opacity={0.55} />
          <rect x={12} y={66} width={76} height={19} rx={4} fill={u("gold")} stroke="#8E5304" strokeWidth={2.4} />
          <rect x={14} y={68} width={72} height={4} rx={2} fill="#FFFFFF" opacity={0.35} />
          {tips.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y - 3.5} r={i === 2 ? 5.6 : 4.6} fill={u("ruby")} stroke="#7A0A1E" strokeWidth={1.6} />
          ))}
          <circle cx={30} cy={76} r={4.8} fill={u("sapphire")} stroke="#133F7D" strokeWidth={1.6} />
          <circle cx={50} cy={76} r={5.8} fill={u("ruby")} stroke="#7A0A1E" strokeWidth={1.6} />
          <circle cx={70} cy={76} r={4.8} fill={u("emerald")} stroke="#08502D" strokeWidth={1.6} />
          <circle cx={48.5} cy={74.2} r={1.5} fill="#FFFFFF" opacity={0.9} />
        </>
      );
    }

    case "angel":
      return (
        <>
          <defs>
            <linearGradient id={g("wing")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#DCE5F5" />
            </linearGradient>
            <linearGradient id={g("gown")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.6" stopColor="#F4EFE6" />
              <stop offset="1" stopColor="#D9D0C0" />
            </linearGradient>
            <radialGradient id={g("skin")} cx="0.4" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#FFE6CF" />
              <stop offset="1" stopColor="#F2B88E" />
            </radialGradient>
            <linearGradient id={g("hair")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFE07A" />
              <stop offset="1" stopColor="#E59A12" />
            </linearGradient>
          </defs>
          <path d="M45 54C22 52 6 36 8 12C25 14 40 24 46 42Z" fill={u("wing")} stroke="#B8C4DA" strokeWidth={2} strokeLinejoin="round" />
          <path d="M55 54C78 52 94 36 92 12C75 14 60 24 54 42Z" fill={u("wing")} stroke="#B8C4DA" strokeWidth={2} strokeLinejoin="round" />
          <path d="M14 20C24 24 34 32 42 44M14 30C24 34 32 40 40 50M20 14C28 20 36 28 44 40" fill="none" stroke="#C5D0E4" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M86 20C76 24 66 32 58 44M86 30C76 34 68 40 60 50M80 14C72 20 64 28 56 40" fill="none" stroke="#C5D0E4" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M40 46C44 42 56 42 60 46L77 90C66 93 34 93 23 90Z" fill={u("gown")} stroke="#B9AE97" strokeWidth={2} strokeLinejoin="round" />
          <path d="M23 90C34 93 66 93 77 90" fill="none" stroke="#E9B33A" strokeWidth={3} strokeLinecap="round" />
          <path d="M42 54C47 58 53 58 58 54" fill="none" stroke="#D9D0C0" strokeWidth={1.6} strokeLinecap="round" />
          <path d="M44 62 40 84M56 62 60 84M50 64V86" fill="none" stroke="#D9D0C0" strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
          <ellipse cx={46} cy={58} rx={4.2} ry={3.2} fill={u("skin")} />
          <ellipse cx={54} cy={58} rx={4.2} ry={3.2} fill={u("skin")} />
          <circle cx={50} cy={31} r={13} fill={u("skin")} stroke="#D99A6E" strokeWidth={1.4} />
          <path d="M36.5 32C34 14 66 14 63.5 32C60 23 40 23 36.5 32Z" fill={u("hair")} stroke="#B87408" strokeWidth={1.2} />
          <circle cx={36.5} cy={34} r={4.2} fill={u("hair")} stroke="#B87408" strokeWidth={1.2} />
          <circle cx={63.5} cy={34} r={4.2} fill={u("hair")} stroke="#B87408" strokeWidth={1.2} />
          <ellipse cx={50} cy={11.5} rx={14} ry={4.4} fill="none" stroke="#B87408" strokeWidth={4.6} />
          <ellipse cx={50} cy={11.5} rx={14} ry={4.4} fill="none" stroke="#FFD84A" strokeWidth={2.8} />
          <path d="M43 33q2.4 2.4 4.8 0M52.2 33q2.4 2.4 4.8 0" fill="none" stroke="#5B3216" strokeWidth={1.8} strokeLinecap="round" />
          <ellipse cx={41.5} cy={37.5} rx={2.8} ry={1.8} fill="#FF8A8A" opacity={0.55} />
          <ellipse cx={58.5} cy={37.5} rx={2.8} ry={1.8} fill="#FF8A8A" opacity={0.55} />
          <path d="M47 39q3 2.6 6 0" fill="none" stroke="#5B3216" strokeWidth={1.7} strokeLinecap="round" />
        </>
      );

    case "poinsettia": {
      const eight = Array.from({ length: 8 }, (_, i) => i * 45);
      return (
        <>
          <defs>
            <linearGradient id={g("back")} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#7E0E1E" />
              <stop offset="1" stopColor="#C9182E" />
            </linearGradient>
            <linearGradient id={g("front")} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#B80F28" />
              <stop offset="1" stopColor="#FF4B5E" />
            </linearGradient>
            <linearGradient id={g("leaf")} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#0E5A2E" />
              <stop offset="1" stopColor="#2FA55B" />
            </linearGradient>
            <radialGradient id={g("core")} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#FFF2A0" />
              <stop offset="1" stopColor="#E09A0B" />
            </radialGradient>
          </defs>
          {[150, 180, 210].map((a) => (
            <path key={a} d={PETAL} transform={`translate(50 46) rotate(${a}) scale(0.95)`} fill={u("leaf")} stroke="#0A4122" strokeWidth={1.6} strokeLinejoin="round" />
          ))}
          {eight.map((a) => (
            <path key={`b${a}`} d={PETAL} transform={`translate(50 46) rotate(${a})`} fill={u("back")} stroke="#5C0916" strokeWidth={1.8} strokeLinejoin="round" />
          ))}
          {eight.map((a) => (
            <g key={`f${a}`} transform={`translate(50 46) rotate(${a + 22.5}) scale(0.8)`}>
              <path d={PETAL} fill={u("front")} stroke="#8E0C20" strokeWidth={1.8} strokeLinejoin="round" />
              <path d="M0 -6V-32" stroke="#FFC0C6" strokeWidth={1.6} strokeLinecap="round" opacity={0.55} />
            </g>
          ))}
          <circle cx={50} cy={46} r={8} fill={u("core")} stroke="#9A5C06" strokeWidth={1.6} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <circle key={a} cx={50 + 4.2 * Math.cos(rad(a))} cy={46 + 4.2 * Math.sin(rad(a))} r={1.35} fill="#B45309" />
          ))}
          <circle cx={48} cy={43.8} r={1.6} fill="#FFFFFF" opacity={0.85} />
        </>
      );
    }

    case "moon":
      return (
        <>
          <defs>
            <linearGradient id={g("gold")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF3B0" />
              <stop offset="0.5" stopColor="#FFC93C" />
              <stop offset="1" stopColor="#D88A05" />
            </linearGradient>
            <mask id={g("cut")}>
              <rect width="100" height="100" fill="#fff" />
              <circle cx={72} cy={34} r={31} fill="#000" />
            </mask>
          </defs>
          <g transform="rotate(-14 50 50)">
            <g mask={u("cut")}>
              <circle cx={50} cy={50} r={41} fill="#D88A05" />
              <circle cx={50} cy={50} r={37.5} fill={u("gold")} />
              <path d="M17 62C14 46 22 30 36 21" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
            </g>
            <g transform="translate(29 56) scale(1.55)">
              <ellipse cx={-7} cy={4.2} rx={3.4} ry={2.1} fill="#FF7F7F" opacity={0.55} />
              <ellipse cx={7} cy={4.2} rx={3.4} ry={2.1} fill="#FF7F7F" opacity={0.55} />
              <path d="M-8 -1.4q3 -3.2 6 0M2 -1.4q3 -3.2 6 0" fill="none" stroke="#5C3306" strokeWidth={1.7} strokeLinecap="round" />
              <path d="M-3.2 4q3.2 3.2 6.4 0" fill="none" stroke="#5C3306" strokeWidth={1.6} strokeLinecap="round" />
            </g>
          </g>
          <path d="M82 12l1.8 4.6 4.6 1.8-4.6 1.8L82 24.8l-1.8-4.6-4.6-1.8 4.6-1.8Z" fill="#FFE98A" />
        </>
      );

    case "northstar":
      return (
        <>
          <defs>
            <linearGradient id={g("fill")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF9D6" />
              <stop offset="0.5" stopColor="#FFD54A" />
              <stop offset="1" stopColor="#E59A00" />
            </linearGradient>
            <radialGradient id={g("halo")}>
              <stop offset="0" stopColor="#FFF1A8" stopOpacity={0.55} />
              <stop offset="1" stopColor="#FFD84A" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={50} cy={48} r={44} fill={u("halo")} />
          <path
            d="M50 5C53 30 60 43 93 48C60 53 53 66 50 91C47 66 40 53 7 48C40 43 47 30 50 5Z"
            fill={u("fill")}
            stroke="#B97800"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M50 5C53 30 60 43 93 48C60 53 53 66 50 91Z" fill="#B45309" opacity={0.16} />
          <path d="M50 5C47 30 40 43 7 48C40 52 47 40 50 5Z" fill="#FFFFFF" opacity={0.35} />
          <g transform="translate(50 48) rotate(45) scale(0.5) translate(-50 -48)">
            <path
              d="M50 5C53 30 60 43 93 48C60 53 53 66 50 91C47 66 40 53 7 48C40 43 47 30 50 5Z"
              fill="#FFF6C4"
              stroke="#E0A010"
              strokeWidth={3.4}
              strokeLinejoin="round"
            />
          </g>
          <circle cx={50} cy={48} r={4.2} fill="#FFFFFF" stroke="#E0A010" strokeWidth={1.4} />
          <path d="M20 20l1.4 3.6 3.6 1.4-3.6 1.4L20 30l-1.4-3.6-3.6-1.4 3.6-1.4Z" fill="#FFF3B0" />
          <path d="M82 72l1.1 2.8 2.8 1.1-2.8 1.1L82 79.8l-1.1-2.8-2.8-1.1 2.8-1.1Z" fill="#FFF3B0" />
        </>
      );

    case "snowglobe":
      return (
        <>
          <defs>
            <radialGradient id={g("glass")} cx="0.35" cy="0.28" r="0.85">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} />
              <stop offset="0.35" stopColor="#CDE7FF" stopOpacity={0.35} />
              <stop offset="1" stopColor="#6FA8E6" stopOpacity={0.55} />
            </radialGradient>
            <linearGradient id={g("base")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9C5A06" />
              <stop offset="0.3" stopColor="#F2B73A" />
              <stop offset="0.5" stopColor="#FFF0B0" />
              <stop offset="0.75" stopColor="#E8A92A" />
              <stop offset="1" stopColor="#8E5204" />
            </linearGradient>
            <clipPath id={g("clip")}>
              <circle cx={50} cy={41} r={33} />
            </clipPath>
          </defs>
          <circle cx={50} cy={41} r={33} fill="#16345C" opacity={0.55} />
          <g clipPath={u("clip")}>
            <rect x={14} y={8} width={72} height={66} fill="#27508A" opacity={0.7} />
            <ellipse cx={50} cy={68} rx={30} ry={11} fill="#FFFFFF" />
            <polygon points="50,20 39,40 61,40" fill="#1E7A46" stroke="#0F4F2C" strokeWidth={1.2} strokeLinejoin="round" />
            <polygon points="50,29 36,51 64,51" fill="#26905A" stroke="#0F4F2C" strokeWidth={1.2} strokeLinejoin="round" />
            <polygon points="50,39 33,62 67,62" fill="#2FA866" stroke="#0F4F2C" strokeWidth={1.2} strokeLinejoin="round" />
            <rect x={47.5} y={62} width={5} height={7} fill="#7A4A1D" />
            <path d="M50 14l1.6 4 4 1.6-4 1.6L50 25l-1.6-3.8-4-1.6 4-1.6Z" fill="#FFE27A" />
            {[
              [26, 24], [72, 22], [34, 46], [68, 44], [22, 54], [78, 56], [58, 16], [42, 14], [64, 62], [36, 64],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.7 : 1.2} fill="#FFFFFF" opacity={0.95} />
            ))}
          </g>
          <circle cx={50} cy={41} r={33} fill={u("glass")} stroke="#E4F1FF" strokeWidth={2} />
          <path d="M27 28C30 19 38 13 47 11" fill="none" stroke="#FFFFFF" strokeWidth={4.6} strokeLinecap="round" opacity={0.85} />
          <circle cx={72} cy={58} r={2.6} fill="#FFFFFF" opacity={0.5} />
          <path d="M26 72C36 76 64 76 74 72L80 90C66 93 34 93 20 90Z" fill={u("base")} stroke="#7A4503" strokeWidth={2.2} strokeLinejoin="round" />
          <rect x={22} y={72} width={56} height={5} rx={2.5} fill="#FFE9A0" stroke="#7A4503" strokeWidth={1.6} />
          <circle cx={50} cy={83} r={2.6} fill="#D5192F" stroke="#7E0B18" strokeWidth={1.2} />
        </>
      );
  }
}

/** The topper as a stand-alone picture (for the picker strip and thumbnails). */
export function TopperGraphic({ topper, className }: { topper: Topper; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <TopperShapes topper={topper} uid={`tg${uid}`} />
    </svg>
  );
}
