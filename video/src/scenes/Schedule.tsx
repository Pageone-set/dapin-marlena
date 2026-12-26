import { interpolate, useCurrentFrame } from "remotion";
import { Check, EASE, Headline, Phone, Stage, useRise } from "../ui";
import { C } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const weeks = ["Jumat, 3 Jan", "Jumat, 10 Jan", "Jumat, 17 Jan", "Jumat, 24 Jan"];
const PAY = [40, 62, 84, 106]; // frame saat tiap cicilan ditandai lunas

const Row: React.FC<{ i: number; label: string }> = ({ i, label }) => {
  const f = useCurrentFrame();
  const r = useRise(16 + i * 5, 30, 14);
  const done = interpolate(f, [PAY[i], PAY[i] + 8], [0, 1], clamp);
  return (
    <div style={{ ...r, display: "flex", alignItems: "center", gap: 26, padding: "28px 0", borderTop: i ? `2px solid ${C.line}` : "none" }}>
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          border: `4px solid ${done > 0.5 ? C.success : C.line}`,
          background: done > 0.5 ? C.success : C.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: interpolate(f, [PAY[i], PAY[i] + 5, PAY[i] + 10], [1, 1.18, 1], clamp),
        }}
      >
        {done > 0.5 && <Check size={40} color={C.white} />}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>Cicilan {i + 1}</div>
        <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted }}>{label}</div>
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: done > 0.5 ? C.success : C.ink }}>Rp 300.000</div>
    </div>
  );
};

export const Schedule = () => {
  const f = useCurrentFrame();
  const paid = PAY.filter((p) => f >= p + 4).length;
  const progress = interpolate(f, [PAY[0], PAY[3] + 8], [0, 1], { ...clamp, easing: EASE });
  const lunas = interpolate(f, [118, 132], [0, 1], clamp);
  return (
    <Stage name="Jadwal cicilan">
      <Headline at={0}>Jadwal cicilan mingguan, otomatis</Headline>
      <Phone>
        <div style={{ padding: "110px 52px 0" }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: C.inkMuted }}>Rina Andayani</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted, marginTop: 24 }}>Sisa piutang</div>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
            {paid === 4 ? "Rp 0" : "+Rp " + (1_200_000 - paid * 300_000).toLocaleString("id-ID")}
          </div>
          <div style={{ height: 22, borderRadius: 11, background: C.sunken, marginTop: 24, overflow: "hidden" }}>
            <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 11, background: C.lava }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted, margin: "16px 0 30px" }}>{paid} dari 4 cicilan</div>
          {weeks.map((w, i) => (
            <Row key={w} i={i} label={w} />
          ))}
          <div
            style={{
              marginTop: 30,
              borderRadius: 32,
              background: C.successSoft,
              color: C.success,
              padding: "30px 0",
              textAlign: "center",
              fontSize: 46,
              fontWeight: 800,
              opacity: lunas,
              scale: interpolate(f, [118, 132], [0.8, 1], { ...clamp, easing: EASE }),
            }}
          >
            Lunas
          </div>
        </div>
      </Phone>
    </Stage>
  );
};
