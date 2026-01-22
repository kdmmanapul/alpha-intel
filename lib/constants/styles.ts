export const ANIMATION_EASING = [0.25, 0.46, 0.45, 0.94] as const;

export const COLORS = {
  background: "#141614",
  primary: "#A2FE00",
  primaryDark: "#008B01",
  text: "#F3F4F6",
  textMuted: "#9CA3AF",
  textDark: "#595959",
  categoryText: "#BED8C2",
  border: "rgba(255, 255, 255, 0.08)",
  cardBg: "rgba(255, 255, 255, 0.05)",
} as const;

export const CARD_STYLES = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow:
    "0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)",
  hoverBoxShadow:
    "0px 12px 40px rgba(0, 0, 0, 0.4), 0px 0px 30px rgba(162, 254, 0, 0.1), inset 0px 1px 0px rgba(255, 255, 255, 0.1)",
  hoverBorder: "rgba(162, 254, 0, 0.2)",
} as const;

export const FONT_FAMILY =
  "var(--font-space-grotesk), system-ui, sans-serif" as const;
