import { Easing, interpolate, useCurrentFrame } from "remotion";
import { ArrowDownLeft, EASE, Headline, Phone, rupiah, Stage, useRise } from "../ui";
import { C } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Field: React.FC<{ label: string; value: string; at: number; strong?: boolean }> = ({ label, value, at, strong }) => {
  const r = useRise(at, 30, 14);
  return (
    <div style={{ ...r, marginBottom: 30 }}>
      <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted, marginBottom: 10 }}>{label}</div>
      <div
        style={{
          height: 104,
          borderRadius: 28,
          border: `3px solid ${strong ? C.ink : C.line}`,
          background: C.white,
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          fontSize: strong ? 52 : 42,
          fontWeight: strong ? 800 : 600,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const NewLoan = () => {
  const f = useCurrentFrame();
  const amount = interpolate(f, [34, 70], [0, 1_000_000], { ...clamp, easing: EASE });
  return (
    <Stage name="Catat pinjaman">
      <Headline at={0}>Catat pinjaman dalam hitungan detik</Headline>
      <Phone
        style={{
          translate: interpolate(f, [6, 30], ["0px 500px", "0px 0px"], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
        }}
      >
        <div style={{ padding: "110px 52px 0" }}>
          <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 40 }}>Catat pinjaman</div>
          <Field label="Nama peminjam" value="Rina Andayani" at={22} />
          <Field label="Nominal" value={rupiah(amount)} at={30} strong />
          <div style={{ ...useRise(74, 30, 14), display: "flex", gap: 20, marginBottom: 30 }}>
            {["Rp 300.000", "4 kali", "Mingguan"].map((t, i) => (
              <div
                key={t}
                style={{
                  flex: 1,
                  height: 96,
                  borderRadius: 48,
                  background: i === 2 ? C.ink : C.sunken,
                  color: i === 2 ? C.snow : C.ink,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                  fontWeight: 700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div
            style={{
              ...useRise(132, 30, 14),
              borderRadius: 32,
              background: C.lavaSoft,
              padding: "30px 34px",
              display: "flex",
              alignItems: "center",
              gap: 22,
            }}
          >
            <div style={{ width: 64, height: 64, borderRadius: 32, background: C.lava, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ArrowDownLeft size={36} />
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 600, color: C.lavaText }}>Piutang · total kembali</div>
              <div style={{ fontSize: 50, fontWeight: 800, color: C.ink }}>Rp 1.200.000</div>
              <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted }}>Jasa Rp 200.000 (20%)</div>
            </div>
          </div>
          <div
            style={{
              ...useRise(158, 30, 14),
              marginTop: 40,
              height: 112,
              borderRadius: 56,
              background: C.lava,
              color: C.void,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 42,
              fontWeight: 800,
              scale: interpolate(f, [180, 186, 192], [1, 0.95, 1], clamp),
            }}
          >
            Simpan pinjaman
          </div>
        </div>
      </Phone>
    </Stage>
  );
};
