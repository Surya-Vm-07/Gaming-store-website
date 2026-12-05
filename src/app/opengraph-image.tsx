import { ImageResponse } from "next/og";

export const alt = "NEXUS ARENA · 60-rig esports arena, hardware store and tournament hub";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#05060A",
          backgroundImage:
            "linear-gradient(rgba(120,180,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(120,180,255,0.08) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          color: "#E8F1FF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 20px",
              borderRadius: 999,
              border: "1px solid rgba(120,180,255,0.24)",
              fontSize: 22,
              letterSpacing: 4,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#00D2FF" }} />
            LIVE · 60 RIGS · 360HZ
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -6, lineHeight: 0.95 }}>NEXUS ARENA</div>
          <div style={{ marginTop: 24, fontSize: 40, color: "#00D2FF" }}>Play at the apex.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#8A94A8" }}>
          <span>Book a rig · Shop gear · Enter brackets</span>
          <span>Bengaluru · Open 24/7</span>
        </div>
      </div>
    ),
    size,
  );
}
