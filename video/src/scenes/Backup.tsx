import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Check, EASE, Headline, Stage, Sub } from "../ui";
import { C } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Backup = () => {
  const f = useCurrentFrame();
  return (
    <Stage name="Backup Google Drive">
      <Headline at={0}>Cadangan aman di Google Drive Anda</Headline>
      {/* HP kecil */}
      <div
        style={{
          position: "absolute",
          left: 170,
          top: 760,
          width: 230,
          height: 420,
          borderRadius: 46,
          background: C.gluon,
          border: `4px solid ${C.slate}`,
          opacity: interpolate(f, [6, 18], [0, 1], clamp),
        }}
      >
        <div style={{ margin: "70px 34px 0", height: 22, borderRadius: 11, background: C.slate }} />
        <div style={{ margin: "20px 34px 0", height: 22, width: 110, borderRadius: 11, background: C.slate }} />
        <div style={{ margin: "40px 34px 0", height: 90, borderRadius: 20, background: C.lava }} />
      </div>
      {/* Awan */}
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 800,
          width: 280,
          height: 280,
          borderRadius: 140,
          background: C.snow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: interpolate(f, [10, 22], [0, 1], clamp),
          scale: interpolate(f, [10, 26], [0.6, 1], { ...clamp, easing: Easing.spring({ damping: 14 }), output: "perceptual-scale" }),
        }}
      >
        <svg width={150} height={150} viewBox="0 0 24 24" fill="none" stroke={C.void} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z" />
        </svg>
        <div
          style={{
            position: "absolute",
            right: 6,
            bottom: 6,
            width: 92,
            height: 92,
            borderRadius: 46,
            background: C.successDark,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: interpolate(f, [70, 82], [0, 1], { ...clamp, easing: Easing.spring({ damping: 10 }), output: "perceptual-scale" }),
          }}
        >
          <Check size={52} color={C.void} />
        </div>
      </div>
      {/* Paket data yang terbang */}
      {[0, 1, 2].map((i) => {
        const s = 26 + i * 12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 420,
              top: 930,
              width: 46,
              height: 46,
              borderRadius: 14,
              background: C.lava,
              opacity: interpolate(f, [s, s + 6, s + 26, s + 32], [0, 1, 1, 0], clamp),
              translate: interpolate(f, [s, s + 30], ["0px 0px", "230px 0px"], { ...clamp, easing: EASE }),
            }}
          />
        );
      })}
      <Sub at={44} top={1300} size={48}>
        Data hanya di HP dan di folder aplikasi pribadi di Drive Anda.
      </Sub>
      <Sub at={58} top={1480} size={44} color={C.lava}>
        Tanpa server. Tanpa pelacak.
      </Sub>
    </Stage>
  );
};
