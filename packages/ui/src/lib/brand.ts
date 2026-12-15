/** Brand values editable from the dashboard (Settings → Design). */
export interface BrandTokens {
  primary: string;
  onPrimary: string;
  deep: string;
  cream: string;
  muted: string;
  gold: string;
  text: string;
  textMuted: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  radius?: number;
}

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FONT = /^[A-Za-z0-9 ]{1,60}$/;

function color(value: string, fallback: string) {
  return HEX.test(value) ? value : fallback;
}

/** Font family names are restricted to letters, digits and spaces so they are safe in CSS and URLs. */
export function safeFontName(value: string, fallback: string): string {
  return FONT.test(value.trim()) ? value.trim() : fallback;
}

/**
 * CSS custom properties for the SALORA brand, mapped onto both our own
 * `--salora-*` variables and the Astryx semantic tokens components read.
 * Values are validated so dashboard input can never inject CSS.
 */
export function brandCss(tokens: BrandTokens): string {
  const primary = color(tokens.primary, "#034D2C");
  const onPrimary = color(tokens.onPrimary, "#FFFFFF");
  const text = color(tokens.text, "#1D1D1B");
  const textMuted = color(tokens.textMuted, "#6B6556");
  const border = color(tokens.border, "#E6D8C3");
  const muted = color(tokens.muted, "#F6EBDD");
  const radius = Math.min(32, Math.max(0, Math.round(tokens.radius ?? 16)));
  const heading = safeFontName(tokens.headingFont, "Playfair Display");
  const body = safeFontName(tokens.bodyFont, "Poppins");

  const vars: Record<string, string> = {
    "--salora-primary": primary,
    "--salora-on-primary": onPrimary,
    "--salora-deep": color(tokens.deep, "#0C3321"),
    "--salora-cream": color(tokens.cream, "#FBEFE1"),
    "--salora-muted": muted,
    "--salora-gold": color(tokens.gold, "#54472C"),
    "--salora-text": text,
    "--salora-text-muted": textMuted,
    "--salora-border": border,
    "--salora-radius": `${radius}px`,
    "--salora-font-heading": `"${heading}", Georgia, "Times New Roman", serif`,
    "--salora-font-body": `"${body}", system-ui, -apple-system, "Segoe UI", sans-serif`,
    // Astryx semantic tokens (see `astryx docs tokens`).
    "--color-accent": primary,
    "--color-on-accent": onPrimary,
    "--color-text-accent": primary,
    "--color-icon-accent": primary,
    "--color-accent-muted": `color-mix(in srgb, ${primary} 16%, transparent)`,
    "--color-text-primary": text,
    "--color-text-secondary": textMuted,
    "--color-icon-primary": text,
    "--color-icon-secondary": textMuted,
    "--color-border": border,
    "--color-border-emphasized": `color-mix(in srgb, ${border} 70%, ${text} 30%)`,
    "--color-background-body": "#FFFFFF",
    "--color-background-surface": "#FFFFFF",
    "--color-background-card": "#FFFFFF",
    "--color-background-muted": muted,
    "--font-family-heading": "var(--salora-font-heading)",
    "--font-family-body": "var(--salora-font-body)",
    "--radius-container": `${radius}px`,
    "--radius-element": `${Math.round(radius * 0.75)}px`,
    "--radius-inner": `${Math.round(radius * 0.5)}px`,
  };

  const body_ = Object.entries(vars)
    .map(([key, value]) => `${key}:${value};`)
    .join("");
  // Unlayered, so it wins over Astryx's layered theme tokens.
  return `:root,[data-astryx-theme]{${body_}}`;
}

/** Google Fonts stylesheet URL for the heading and body fonts. */
export function googleFontsUrl(tokens: Pick<BrandTokens, "headingFont" | "bodyFont">): string {
  const families = [
    `family=${encodeURIComponent(safeFontName(tokens.headingFont, "Playfair Display")).replace(/%20/g, "+")}:wght@500;600;700`,
    `family=${encodeURIComponent(safeFontName(tokens.bodyFont, "Poppins")).replace(/%20/g, "+")}:wght@400;500;600;700`,
  ];
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}
