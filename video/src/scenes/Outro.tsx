import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Stage, Sub } from "../ui";
import { C } from "../theme";

export const Outro = () => {
  const f = useCurrentFrame();
  return (
    <Stage name="Outro">
      <Interactive.Div
        name="Logo box"
        style={{
          position: "absolute",
          left: 420,
          top: 520,
          width: 240,
          height: 240,
          borderRadius: 68,
          background: C.snow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: interpolate(f, [0, 20], [0.5, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 14 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <Img name="Logo" src={staticFile("logo-mark.png")} style={{ width: 160, height: 160 }} />
      </Interactive.Div>
      <Interactive.Div
        name="Brand"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 830,
          textAlign: "center",
          fontSize: 110,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          opacity: interpolate(f, [10, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Dapin <span style={{ color: C.lava }}>Marlena</span>
      </Interactive.Div>
      <Interactive.Div
        name="CTA"
        style={{
          position: "absolute",
          left: 130,
          right: 130,
          top: 1040,
          height: 120,
          borderRadius: 60,
          background: C.lava,
          color: C.void,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 50,
          fontWeight: 800,
          opacity: interpolate(f, [24, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(f, [24, 40], ["0px 40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Catat pinjaman. Tandai lunas.
      </Interactive.Div>
      <Sub at={40} top={1240} size={44}>
        pageone-set.github.io/dapin-marlena
      </Sub>
    </Stage>
  );
};
