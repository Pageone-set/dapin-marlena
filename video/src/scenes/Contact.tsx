import { interpolate, useCurrentFrame } from "remotion";
import { EASE, Headline, Phone, Stage, useRise } from "../ui";
import { C } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PhoneIcon = ({ c = C.ink }) => (
  <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);
const ChatIcon = ({ c = C.ink }) => (
  <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
);

const PhoneRow: React.FC<{ n: string; at: number }> = ({ n, at }) => (
  <div style={{ ...useRise(at, 30, 14), display: "flex", alignItems: "center", gap: 20, padding: "22px 0", borderTop: `2px solid ${C.line}` }}>
    <div style={{ flex: 1, fontSize: 42, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{n}</div>
    {[PhoneIcon, ChatIcon].map((I, i) => (
      <div key={i} style={{ width: 96, height: 96, borderRadius: 48, background: C.sunken, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <I />
      </div>
    ))}
  </div>
);

export const Contact = () => {
  const f = useCurrentFrame();
  return (
    <Stage name="Kontak dan ingatkan">
      <Headline at={0}>Nomor, identitas, lalu ingatkan lewat WhatsApp</Headline>
      <Phone>
        <div style={{ padding: "110px 52px 0" }}>
          <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 30 }}>Kontak</div>
          <PhoneRow n="0812-3456-7890" at={12} />
          <PhoneRow n="0857-1122-3344" at={18} />
          <div style={{ ...useRise(24, 30, 14), display: "flex", alignItems: "center", gap: 24, padding: "26px 0", borderTop: `2px solid ${C.line}` }}>
            <div style={{ width: 96, height: 72, borderRadius: 14, background: `linear-gradient(135deg, ${C.lavaSoft}, ${C.sunken})`, border: `2px solid ${C.line}` }} />
            <div>
              <div style={{ fontSize: 40, fontWeight: 700 }}>KTP</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: C.inkMuted, fontVariantNumeric: "tabular-nums" }}>3201 2345 6789 0001</div>
            </div>
          </div>
          <div
            style={{
              ...useRise(36, 30, 14),
              marginTop: 40,
              height: 112,
              borderRadius: 56,
              background: C.ink,
              color: C.snow,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 42,
              fontWeight: 800,
              gap: 18,
              scale: interpolate(f, [52, 58, 64], [1, 0.94, 1], clamp),
            }}
          >
            <ChatIcon c={C.snow} /> Ingatkan
          </div>
        </div>
      </Phone>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 1470,
          borderRadius: "40px 40px 40px 10px",
          background: C.gluon,
          border: `2px solid ${C.slate}`,
          padding: "36px 40px",
          fontSize: 40,
          fontWeight: 600,
          lineHeight: 1.35,
          color: C.snow,
          boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          opacity: interpolate(f, [64, 76], [0, 1], clamp),
          translate: interpolate(f, [64, 80], ["0px 80px", "0px 0px"], { ...clamp, easing: EASE }),
        }}
      >
        Halo Rina, mengingatkan cicilan ke-3 sebesar Rp 300.000 jatuh tempo Jumat, 17 Jan. Terima kasih.
      </div>
    </Stage>
  );
};
