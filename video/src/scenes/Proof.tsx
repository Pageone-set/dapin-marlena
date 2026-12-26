import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Check, EASE, Headline, Phone, Stage, useRise } from "../ui";
import { C } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Tangkapan layar transfer yang biasanya dikirim lewat WhatsApp (ilustrasi). */
const TransferShot = () => (
  <div style={{ width: 360, height: 560, borderRadius: 36, background: C.white, boxShadow: "0 30px 80px rgba(0,0,0,0.35)", padding: 34, color: C.ink }}>
    <div style={{ width: 84, height: 84, borderRadius: 42, background: C.successSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "20px auto" }}>
      <Check size={46} color={C.success} />
    </div>
    <div style={{ textAlign: "center", fontSize: 30, fontWeight: 700 }}>Transfer berhasil</div>
    <div style={{ textAlign: "center", fontSize: 50, fontWeight: 800, marginTop: 12 }}>Rp 300.000</div>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ height: 18, borderRadius: 9, background: C.sunken, marginTop: i ? 18 : 44, width: `${90 - i * 18}%` }} />
    ))}
  </div>
);

export const Proof = () => {
  const f = useCurrentFrame();
  const fly = { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) };
  return (
    <Stage name="Bukti pembayaran">
      <Headline at={0}>Simpan bukti transfer dari WhatsApp</Headline>
      <Phone>
        <div style={{ padding: "110px 52px 0" }}>
          <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 36 }}>Catat pembayaran</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.inkMuted }}>Jumlah</div>
          <div style={{ fontSize: 84, fontWeight: 800, marginBottom: 36 }}>Rp 300.000</div>
          <div
            style={{
              ...useRise(10, 30, 14),
              height: 220,
              borderRadius: 32,
              border: `3px dashed ${interpolate(f, [70, 76], [0, 1], clamp) > 0.5 ? C.success : C.dusty}`,
              background: interpolate(f, [70, 76], [0, 1], clamp) > 0.5 ? C.successSoft : C.white,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
              fontSize: 38,
              fontWeight: 700,
              color: interpolate(f, [70, 76], [0, 1], clamp) > 0.5 ? C.success : C.inkMuted,
            }}
          >
            {interpolate(f, [70, 76], [0, 1], clamp) > 0.5 ? (
              <>
                <Check size={44} color={C.success} /> Ada bukti
              </>
            ) : (
              "Lampirkan bukti (opsional)"
            )}
          </div>
          <div
            style={{
              ...useRise(84, 30, 14),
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
            }}
          >
            Simpan pembayaran
          </div>
        </div>
      </Phone>
      <div
        style={{
          position: "absolute",
          left: 360,
          top: 1180,
          opacity: interpolate(f, [24, 34, 70, 78], [0, 1, 1, 0], clamp),
          translate: interpolate(f, [24, 40, 70], ["380px 200px", "300px -40px", "0px -140px"], fly),
          rotate: interpolate(f, [24, 40, 70], ["10deg", "6deg", "0deg"], fly),
          scale: interpolate(f, [40, 70], [1, 0.45], { ...clamp, easing: EASE }),
        }}
      >
        <TransferShot />
      </div>
    </Stage>
  );
};
