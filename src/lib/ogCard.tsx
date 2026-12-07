import { Logo } from "@/components/Logo";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const INK = "#17171a";
const CREAM = "#fdfdfc";

type Card = { kicker: string; title: string; positions?: { label: string; pct: number }[]; footer: string };

// Satori renders a subset of CSS: every element with more than one child needs display: flex.
export function ogCard({ kicker, title, positions = [], footer }: Card) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: CREAM, padding: 64, color: INK, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Logo size={64} />
          <div style={{ fontSize: 34, fontWeight: 700 }}>Sourcefolio</div>
          <div style={{ marginLeft: "auto", fontSize: 26, color: "#6b6b73" }}>{kicker}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: title.length > 40 ? 56 : 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          {positions.length > 0 && (
            <div style={{ display: "flex", gap: 16 }}>
              {positions.map((position) => (
                <div key={position.label} style={{ display: "flex", gap: 10, background: "#eef1ff", borderRadius: 999, padding: "12px 24px", fontSize: 32, fontWeight: 600 }}>
                  <span>${position.label}</span>
                  <span style={{ color: "#0000FF" }}>{position.pct}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#6b6b73" }}>
          <span>{footer}</span>
          <span style={{ color: INK, fontWeight: 600 }}>BNB Smart Chain</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
