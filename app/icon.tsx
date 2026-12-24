import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// O ponto da assinatura é a estrela do universo: núcleo claro, coroa laranja.
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#050706",
      }}
    >
      <svg width="32" height="32" viewBox="0 0 32 32">
        <defs>
          <radialGradient id="coroa">
            <stop offset="0.5" stopColor="#ff9a6b" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ff9a6b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nucleo">
            <stop offset="0" stopColor="#fff4e2" />
            <stop offset="1" stopColor="#ff9a6b" />
          </radialGradient>
        </defs>
        <circle cx="16" cy="16" r="16" fill="url(#coroa)" />
        <circle cx="16" cy="16" r="8.5" fill="url(#nucleo)" />
      </svg>
    </div>,
    size,
  );
}
