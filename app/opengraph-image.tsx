import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0c0b09",
          color: "#f4efe6",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 8, color: "#d4bc8a" }}>LAGOS · BENIN CITY</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, lineHeight: 0.95 }}>Aurane</div>
          <div style={{ marginTop: 16, fontSize: 28 }}>Giving you compliments in a bottle.</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
