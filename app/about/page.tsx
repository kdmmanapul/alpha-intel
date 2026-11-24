import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiFileText,
  FiGift,
  FiTarget,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";

export const metadata: Metadata = {
  title: "About | Alpha Intel",
  description:
    "Alpha Intel is a community platform for crypto trading intelligence: articles, courses, a trading journal, daily quests, rewards and giveaways for Discord-verified members.",
};

const font = "var(--font-space-grotesk), system-ui, sans-serif";

const primaryButtonStyle = {
  background: "linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)",
  boxShadow:
    "0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)",
  fontFamily: font,
  fontWeight: 500,
  fontSize: "14px",
};

interface Feature {
  title: string;
  description: string;
  href: string;
  icon: IconType;
}

const features: Feature[] = [
  {
    title: "Articles & research",
    description:
      "Crypto market news, analysis and research written by the Alpha Intel team, searchable and filterable by category and date.",
    href: "/",
    icon: FiFileText,
  },
  {
    title: "Courses",
    description: "A library of video courses for verified members who want to build their trading knowledge.",
    href: "/course",
    icon: FiBookOpen,
  },
  {
    title: "Trading journal",
    description:
      "Log your trades, then review your performance on a dashboard and calendar to see what is working.",
    href: "/trades",
    icon: FiTrendingUp,
  },
  {
    title: "Daily quests",
    description:
      "Complete daily and bonus quests to earn points and build a streak of active days.",
    href: "/daily-quests",
    icon: FiTarget,
  },
  {
    title: "Rewards shop",
    description: "Spend the points you earn from quests on rewards from the in-app catalog.",
    href: "/daily-quests?tab=rewards",
    icon: FiAward,
  },
  {
    title: "Giveaways",
    description:
      "Enter time-boxed prize campaigns by completing their tasks. Winners are picked by a recorded, auditable draw.",
    href: "/giveaways",
    icon: FiGift,
  },
  {
    title: "Live events",
    description: "Join scheduled live sessions with the community when they are announced.",
    href: "/events",
    icon: FiCalendar,
  },
  {
    title: "KOLs & partners",
    description: "Browse the key opinion leaders (KOLs) and partners in the Alpha Intel network.",
    href: "/network",
    icon: FiUsers,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen px-5 py-10 lg:p-[30px]" style={{ backgroundColor: "#141614" }}>
      <div className="mx-auto max-w-5xl space-y-10 lg:space-y-14">
        {/* Intro */}
        <section className="max-w-3xl">
          <p
            className="text-[#A2FE00] text-sm tracking-[0.2em] uppercase mb-3"
            style={{ fontFamily: font, fontWeight: 500 }}
          >
            About Alpha Intel
          </p>
          <h1
            className="text-white text-3xl lg:text-[42px] mb-5"
            style={{ fontFamily: font, fontWeight: 700, lineHeight: "1.15em" }}
          >
            A community platform for crypto trading intelligence
          </h1>
          <div
            className="space-y-4 text-[#9CA3AF] text-base"
            style={{ fontFamily: font, fontWeight: 400, lineHeight: "1.7em" }}
          >
            <p>
              Alpha Intel brings together the things an active crypto trader uses every day: market
              articles and research, video courses, a personal trading journal, and a community that
              rewards you for showing up.
            </p>
            <p>
              Membership is tied to our Discord community. Connect your Discord account and, once you
              hold the MEXC Verified role in our server, members-only sections such as courses and the
              trading journal unlock in the app.
            </p>
          </div>
        </section>

        {/* Features */}
        <section aria-labelledby="about-features-heading">
          <h2
            id="about-features-heading"
            className="text-white text-xl lg:text-2xl mb-5"
            style={{ fontFamily: font, fontWeight: 700 }}
          >
            What you can do here
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className="group rounded-[12px] p-5 flex flex-col gap-3 border border-white/[0.08] bg-white/[0.04] transition-colors duration-200 hover:border-[#A2FE00]/40"
              >
                <span
                  className="w-10 h-10 rounded-[10px] flex items-center justify-center"
                  style={{ backgroundColor: "rgba(162, 254, 0, 0.1)", color: "#A2FE00" }}
                  aria-hidden="true"
                >
                  <Icon size={20} />
                </span>
                <h3
                  className="text-white text-base transition-colors duration-200 group-hover:text-[#A2FE00]"
                  style={{ fontFamily: font, fontWeight: 600 }}
                >
                  {title}
                </h3>
                <p
                  className="text-[#9CA3AF] text-sm"
                  style={{ fontFamily: font, fontWeight: 400, lineHeight: "1.6em" }}
                >
                  {description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <section
          className="rounded-[12px] p-5 lg:p-6"
          style={{
            backgroundColor: "rgba(162, 254, 0, 0.05)",
            border: "1px solid rgba(162, 254, 0, 0.2)",
          }}
          aria-labelledby="about-disclaimer-heading"
        >
          <h2
            id="about-disclaimer-heading"
            className="text-[#A2FE00] text-base mb-2"
            style={{ fontFamily: font, fontWeight: 600 }}
          >
            Not financial advice
          </h2>
          <p
            className="text-[#D1D5DB] text-sm"
            style={{ fontFamily: font, fontWeight: 400, lineHeight: "1.7em" }}
          >
            Everything on Alpha Intel, including articles, courses, events and community discussion, is
            provided for educational and informational purposes only. It is not financial, investment or
            trading advice. Crypto assets are volatile and you can lose money. Do your own research and
            make your own decisions.
          </p>
        </section>

        {/* Contact */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <h2
              className="text-white text-xl mb-2"
              style={{ fontFamily: font, fontWeight: 700 }}
            >
              Get in touch
            </h2>
            <p
              className="text-[#9CA3AF] text-sm"
              style={{ fontFamily: font, fontWeight: 400, lineHeight: "1.6em" }}
            >
              Questions, partnerships or feedback? Email{" "}
              <a href="mailto:team@alphaintelmedia.com" className="text-[#A2FE00] hover:underline">
                team@alphaintelmedia.com
              </a>{" "}
              or use our contact page, which also links our Discord and Telegram communities.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/contact-us"
              className="inline-block px-6 py-3 rounded-[10px] text-center text-[#090B09]"
              style={primaryButtonStyle}
            >
              Contact us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
