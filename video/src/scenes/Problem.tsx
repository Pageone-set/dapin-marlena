import { interpolate, useCurrentFrame } from "remotion";
import { EASE, Headline, Stage, Sub } from "../ui";
import { C } from "../theme";

const notes = [
  { t: "Rina pinjam 1 jt, sudah bayar berapa ya?", x: 110, y: 760, r: -4, at: 18 },
  { t: "Budi janji cicil tiap Jumat", x: 300, y: 980, r: 3, at: 30 },
  { t: "Bukti transfer di chat mana?", x: 140, y: 1200, r: -2, at: 42 },
];

export const Problem = () => {
  const f = useCurrentFrame();
  return (
    <Stage name="Problem">
      <Headline at={0}>
        Pinjamkan uang, lalu lupa siapa sudah bayar?
      </Headline>
      {notes.map((n) => (
        <div
          key={n.t}
          style={{
            position: "absolute",
            left: n.x,
            top: n.y,
            maxWidth: 680,
            padding: "30px 38px",
            borderRadius: 36,
            background: C.gluon,
            border: `2px solid ${C.slate}`,
            fontSize: 46,
            fontWeight: 600,
            color: C.snow,
            rotate: `${n.r}deg`,
            opacity: interpolate(f, [n.at, n.at + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            scale: interpolate(f, [n.at, n.at + 16], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE }),
          }}
        >
          {n.t}
        </div>
      ))}
      <Sub at={62} top={1530} color={C.lava} size={56}>
        Catat semuanya di satu tempat.
      </Sub>
    </Stage>
  );
};
