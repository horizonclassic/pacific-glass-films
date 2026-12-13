import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The logo's monogram and wordmark, cut from the supplied artwork by
// scripts/build-brand-assets.py (transparent, made for a black ground). The
// artwork's lower lines are left out: see LOCKUP_BOX in that script.
const LOCKUP_W = 818;
const LOCKUP_H = 545;
const lockup = `data:image/png;base64,${readFileSync(
  join(process.cwd(), "src/assets/brand/lockup.png"),
).toString("base64")}`;

const GOLD = "#F3D674";
const IVORY = "#F5F2EB";
const IVORY_BODY = "#CDC8BE";
const IVORY_MUTED = "#9D988E";

export default function OgImage() {
  const lockupWidth = 500;
  const lockupHeight = Math.round((LOCKUP_H / LOCKUP_W) * lockupWidth);

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        background: "#070708",
        backgroundImage:
          "radial-gradient(circle at 22% 45%, rgba(212,166,75,0.16), rgba(7,7,8,0) 55%), radial-gradient(circle at 100% 100%, rgba(59,128,194,0.16), rgba(7,7,8,0) 45%)",
        display: "flex",
        position: "relative",
        fontFamily: "sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Gold hairline along the top edge, as on every band of the site. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "linear-gradient(90deg, rgba(212,166,75,0) 0%, #D4A64B 25%, #F3D674 50%, #D4A64B 75%, rgba(212,166,75,0) 100%)",
          display: "flex",
        }}
      />

      {/* Artwork column */}
      <div
        style={{
          width: 600,
          height: 630,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={lockup} width={lockupWidth} height={lockupHeight} alt="" />
      </div>

      {/* Divider */}
      <div
        style={{
          width: 1,
          height: 400,
          marginTop: 115,
          background: "linear-gradient(180deg, rgba(212,166,75,0) 0%, rgba(212,166,75,0.7) 50%, rgba(212,166,75,0) 100%)",
          display: "flex",
        }}
      />

      {/* Text column */}
      <div
        style={{
          flex: 1,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 70px 0 56px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 15,
            letterSpacing: "0.24em",
            color: GOLD,
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          {site.address.locality}, {site.address.city}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 22,
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: IVORY,
          }}
        >
          {site.tagline}
        </div>
        <div style={{ display: "flex", marginTop: 20, fontSize: 21, color: IVORY_BODY, lineHeight: 1.4 }}>
          {site.name}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 30,
            fontSize: 15,
            letterSpacing: "0.32em",
            color: GOLD,
            fontWeight: 600,
          }}
        >
          {site.motto.join(" • ").toUpperCase()}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 44,
            paddingTop: 22,
            borderTop: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: IVORY }}>{site.phone.display}</div>
          <div style={{ display: "flex", fontSize: 15, color: IVORY_MUTED, letterSpacing: "0.04em" }}>
            Free site visit · Written quote
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
