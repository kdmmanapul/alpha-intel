# Alpha Intel — Design Library

One folder per design, numbered in order. Shared brand files live in `_brand/`.

```
alpha_intel_design/
├─ _brand/                     shared by every design
│  ├─ tokens.css / tokens.json colors, fonts, radius, tap size
│  ├─ fonts/                   Anton 400, Montserrat 500/700/800 (SIL Open Font License, also on Google Fonts)
│  └─ logo/                    ALPHA INTEL● logo, white, transparent PNG (240w / 480w / 720w / full)
└─ 01_intro-screens/           "What is Alpha Intel?" 3-step intro
   ├─ export/00_overview@2x.png          presentation board (all 3 screens)
   ├─ export/screens/0N_*@1x.png / @3x   each screen alone, 390×844 (@3x = 1170×2532)
   ├─ assets/svg/                        vector assets (use these first)
   ├─ assets/png/                        same assets as transparent PNG @1x/@2x/@3x
   └─ source/intro-screens.html          editable source (open in a browser; add ?screen=1|2|3 for one screen)
```

## Brand tokens

| Token | Value | Use |
|---|---|---|
| Lime | `#99F000` | Highlights, buttons, active states only |
| Dark green | `#013328` | Base surfaces, illustration circle |
| Deep green | `#01241C` | Darker surface |
| Off-white | `#FDFDFD` | Text on dark |
| Black | `#000000` | Screen background |
| Muted text | `rgba(253,253,253,.75)` | Descriptions |

Fonts: **Anton** (headlines, UPPERCASE) and **Montserrat** (500 body, 800 labels and buttons).

## 01 — Intro screens spec (390 × 844 frame)

| Element | Spec |
|---|---|
| Padding | 24 px sides, 62 px top (status bar), 42 px bottom (home indicator) |
| Top bar | Logo 120 px wide (left) · "SKIP" Montserrat 800 12 px, tracking .16em, 70% white, 48 px tap area (right). No Skip on screen 3. |
| Illustration | `illustration-0N-*.svg`, 300 × 300, centered, 36 px below top bar |
| Kicker | Montserrat 800, 12 px, tracking .22em, lime, e.g. "01 · WE INFORM" |
| Headline | Anton 42 px / 1.02, uppercase, white with lime last word |
| Description | Montserrat 500, 15 px / 1.6, 75% white, max 300 px wide, centered |
| Back button | 48 px circle, 1.5 px border `rgba(253,253,253,.25)`, `ui-arrow-left_white.svg` 20 px. **Disabled (30% opacity) on screen 1.** |
| Next button | 48 px lime circle, `ui-arrow-right_black.svg` 20 px |
| Start button (screen 3) | 48 px tall pill, lime, "START" Montserrat 800 13 px tracking .14em + `ui-arrow-start_black.svg` 18 px |
| Dots | 8 × 8 px, gap 10 px, inactive 30% white; active is 26 × 8 px lime pill |

Copy:

1. **01 · We Inform**: WEB3 MEDIA & **NEWS.** "Crypto news, market updates, and Web3 coverage, made simple."
2. **02 · We Educate**: LEARN THE **MARKET.** "Trading fundamentals, technical analysis, and risk management. Learning first, no profit promises."
3. **03 · We Connect**: A COMMUNITY THAT **CONNECTS.** "Gaming, online hangouts, and IRL meetups. Learn. Trade. Play. Connect."

Behaviour suggestions: swipe left/right between screens. Skip and Start both close the intro. Show the intro on first launch only. If the app supports reduced motion, don't animate the change between screens.

## Asset list (01_intro-screens/assets)

| File | What |
|---|---|
| `illustration-01-inform.svg` / `-02-educate` / `-03-connect` | Full circle artwork (circle, dashed ring, icon, accent shapes), 320 × 320 |
| `icon-inform.svg` / `icon-educate.svg` / `icon-connect.svg` | Icon only, 120 × 120, for reuse elsewhere |
| `shape-square-lime`, `shape-triangle-white`, `shape-dot-lime`, `shape-dot-white` | Loose accent shapes |
| `ui-arrow-left_*`, `ui-arrow-right_*`, `ui-arrow-start_*` | 24 × 24 arrows in `white`, `black`, `lime` |
| `bg-grid-tile.svg` | 64 × 64 repeating grid tile (dark green + faint lime lines) |

## Open item

The logo only exists as a raster file. Please get the original vector logo (SVG/AI) from whoever designed it. We did not redraw it, to avoid an off-brand copy.
