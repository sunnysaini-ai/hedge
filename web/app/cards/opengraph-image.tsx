import { ImageResponse } from "next/og";

export const alt = "Hedge Cards — which card should I use here?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f6f5f2",
        }}
      >
        <div style={{ display: "flex", width: "100%", height: 16, backgroundColor: "#0f6e4f" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", padding: "0 90px" }}>
          <div style={{ display: "flex", fontSize: 120, fontWeight: 700, color: "#0b0b0b" }}>Hedge Cards</div>
          <div style={{ display: "flex", fontSize: 40, color: "#52514e", marginTop: 20 }}>
            Which card should I use here? Free, private, no card numbers.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
