import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Stage, Sub } from "../ui";
import { C } from "../theme";

export const Intro = () => {
  const f = useCurrentFrame();
  return (
    <Stage name="Intro">
      <Interactive.Div
        name="Logo box"
        style={{
          position: "absolute",
          left: 390,
          top: 560,
          width: 300,
          height: 300,
          borderRadius: 84,
          background: C.snow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 40px 100px rgba(245,110,15,0.25)",
          scale: interpolate(f, [0, 22], [0.4, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <Img name="Logo" src={staticFile("logo-mark.png")} style={{ width: 200, height: 200 }} />
      </Interactive.Div>
      <Interactive.Div
        name="Brand"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 940,
          textAlign: "center",
          fontSize: 120,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          opacity: interpolate(f, [14, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(f, [14, 32], ["0px 50px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Dapin <span style={{ color: C.lava }}>Marlena</span>
      </Interactive.Div>
      <Sub at={30} top={1110} size={52}>
        Catat uang yang Anda pinjamkan, sampai lunas.
      </Sub>
    </Stage>
  );
};
