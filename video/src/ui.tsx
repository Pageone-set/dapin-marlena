import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, fontFamily } from "./theme";

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Muncul naik + memudar, dimulai di frame `at`. */
export const useRise = (at: number, dist = 60, dur = 18) => {
  const f = useCurrentFrame();
  return {
    opacity: interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: EASE }),
    translate: interpolate(f, [at, at + dur], [`0px ${dist}px`, "0px 0px"], { ...clamp, easing: EASE }),
  };
};

/** Latar adegan: gelap Dark Void dengan cahaya lava lembut. */
export const Stage: React.FC<{ children: React.ReactNode; light?: boolean; name: string }> = ({ children, light, name }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      name={name}
      style={{ backgroundColor: light ? C.snow : C.void, fontFamily, color: light ? C.ink : C.snow, overflow: "hidden" }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at 50% ${interpolate(f, [0, 300], [8, 18], clamp)}%, ${light ? "rgba(245,110,15,0.10)" : "rgba(245,110,15,0.20)"}, transparent 70%)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Bingkai HP sederhana. Isi diletakkan di dalam layar (snow). */
export const Phone: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; screen?: string }> = ({ children, style, screen = C.snow }) => (
  <div
    style={{
      position: "absolute",
      left: 150,
      top: 560,
      width: 780,
      height: 1500,
      borderRadius: 96,
      background: "#0B0B0E",
      padding: 22,
      boxShadow: "0 60px 120px rgba(0,0,0,0.45), 0 0 0 2px #2E2E33 inset",
      ...style,
    }}
  >
    <div style={{ width: "100%", height: "100%", borderRadius: 76, background: screen, overflow: "hidden", position: "relative", color: C.ink }}>
      <div style={{ position: "absolute", top: 22, left: "50%", marginLeft: -60, width: 120, height: 34, borderRadius: 20, background: "#0B0B0E" }} />
      {children}
    </div>
  </div>
);

export const Headline: React.FC<{ children: React.ReactNode; at?: number; size?: number; top?: number; color?: string }> = ({ children, at = 0, size = 92, top = 170, color }) => {
  const r = useRise(at);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.08,
        letterSpacing: "-0.025em",
        textAlign: "center",
        color,
        ...r,
      }}
    >
      {children}
    </div>
  );
};

export const Sub: React.FC<{ children: React.ReactNode; at?: number; top: number; color?: string; size?: number }> = ({ children, at = 8, top, color = C.inkMutedDark, size = 46 }) => {
  const r = useRise(at, 40);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top, fontSize: size, fontWeight: 600, lineHeight: 1.3, textAlign: "center", color, ...r }}>
      {children}
    </div>
  );
};

/** Ikon panah piutang (arrow-down-left) dari lucide, digambar sebagai SVG. */
export const ArrowDownLeft: React.FC<{ size?: number; color?: string }> = ({ size = 32, color = C.void }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 7 7 17" />
    <path d="M17 17H7V7" />
  </svg>
);

export const Check: React.FC<{ size?: number; color?: string }> = ({ size = 32, color = C.void }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const rupiah = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
