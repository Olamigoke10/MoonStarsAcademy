import { ImageResponse } from "next/og";
import { school } from "@/content/school";

export const alt = `${school.fullName}, Lagos`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#ffbf2b", color: "#16235a", padding: 80 }}>
      <div style={{ position: "absolute", right: -120, top: 60, width: 620, height: 620, borderRadius: 310, background: "#fff3d1", display: "flex" }} />
      <div style={{ display: "flex", flexDirection: "column", width: 720 }}>
        <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1.02, letterSpacing: -3 }}>We are a constellation of dreams</div>
        <div style={{ fontSize: 36, marginTop: 36 }}>{`${school.fullName}, Lagos`}</div>
      </div>
    </div>,
    size,
  );
}
