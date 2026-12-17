import { ImageResponse } from "next/og";
import { site } from "./data";

export const OG_SIZE = { width: 1200, height: 630 };

type OgCard = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  chips?: string[];
  footer?: string;
};

const ACCENT = "#e0700f";

const fontSizeFor = (title: string) => {
  const n = title.length;
  if (n <= 18) return 104;
  if (n <= 30) return 86;
  if (n <= 46) return 68;
  return 56;
};

export function renderOg(card: OgCard) {
  const { eyebrow, title, subtitle, chips = [], footer } = card;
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
          background: "#000000",
          color: "#ffffff",
          borderTop: `10px solid ${ACCENT}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: "#a3a3a3" }}>{eyebrow}</div>
          <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, color: ACCENT }}>{site.short}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: fontSizeFor(title), fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          {subtitle ? (
            <div style={{ display: "flex", fontSize: 32, marginTop: 24, color: "#d4d4d4", lineHeight: 1.3 }}>{subtitle}</div>
          ) : null}
          {chips.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", marginTop: 32 }}>
              {chips.slice(0, 5).map((c) => (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    fontSize: 24,
                    color: "#ffffff",
                    border: "2px solid #3a3a3a",
                    borderRadius: 999,
                    padding: "8px 22px",
                    marginRight: 14,
                    marginBottom: 12,
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a3a3a3" }}>
          <div style={{ display: "flex" }}>{footer ?? `${site.name}  |  ${site.geo.city}, ${site.geo.country}`}</div>
          <div style={{ display: "flex" }}>{site.status}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
