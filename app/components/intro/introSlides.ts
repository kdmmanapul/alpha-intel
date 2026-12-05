// Copy and artwork for the first-launch intro, from
// docs/alpha_intel_design/01_intro-screens (source/intro-screens.html and the README).

export interface IntroSlide {
  id: "inform" | "educate" | "connect";
  kicker: string;
  /** Headline lines; the last word of the last line is drawn in lime. */
  headline: [string, string];
  highlight: string;
  description: string;
  illustration: string;
}

export const INTRO_SLIDES: readonly IntroSlide[] = [
  {
    id: "inform",
    kicker: "01 · We Inform",
    headline: ["Web3 media", "&"],
    highlight: "news.",
    description: "Crypto news, market updates, and Web3 coverage, made simple.",
    illustration: "/images/intro/illustration-01-inform.svg",
  },
  {
    id: "educate",
    kicker: "02 · We Educate",
    headline: ["Learn the", ""],
    highlight: "market.",
    description:
      "Trading fundamentals, technical analysis, and risk management. Learning first, no profit promises.",
    illustration: "/images/intro/illustration-02-educate.svg",
  },
  {
    id: "connect",
    kicker: "03 · We Connect",
    headline: ["A community", "that"],
    highlight: "connects.",
    description: "Gaming, online hangouts, and IRL meetups. Learn. Trade. Play. Connect.",
    illustration: "/images/intro/illustration-03-connect.svg",
  },
];
