"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ArticleImagePlaceholder from "../ArticleImagePlaceholder";
import { CARD_STYLES, FONT_FAMILY } from "@/lib/constants/styles";

export interface ArticleCardProps {
  id: string | number;
  title: string;
  date: string;
  category: string;
  image: string | null;
  index?: number;
  variant?: "desktop" | "mobile";
}

export default function ArticleCard({
  id,
  title,
  date,
  category,
  image,
  index = 0,
  variant = "desktop",
}: ArticleCardProps) {
  const isMobile = variant === "mobile";
  const imageHeight = isMobile ? "h-[140px]" : "h-[187px]";
  const titleSize = isMobile ? "text-base min-h-[42px]" : "text-xl min-h-[52px]";
  const categorySize = isMobile ? "text-xs" : "text-sm";
  const gradientHeight = isMobile ? "h-12" : "h-16";

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        href={`/article/${id}`}
        className={`flex flex-col h-full rounded-[12px] overflow-hidden ${isMobile ? "p-4" : "p-5"} group relative`}
        style={{
          background: CARD_STYLES.background,
          backdropFilter: "blur(20px)",
          border: CARD_STYLES.border,
          boxShadow: CARD_STYLES.boxShadow,
          transition: "all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-6px) scale(1.01)";
          e.currentTarget.style.boxShadow = CARD_STYLES.hoverBoxShadow;
          e.currentTarget.style.borderColor = CARD_STYLES.hoverBorder;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0) scale(1)";
          e.currentTarget.style.boxShadow = CARD_STYLES.boxShadow;
          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center 30%, rgba(162, 254, 0, 0.08) 0%, transparent 60%)",
          }}
        />

        <div
          className={`rounded-[6px] mb-4 overflow-hidden ${imageHeight} relative w-full`}
          style={{ backgroundColor: "#1a1c1a" }}
        >
          {image ? (
            <img
              src={image}
              alt={title}
              className="transition-transform duration-500 ease-out group-hover:scale-105 w-full h-full object-cover block"
            />
          ) : (
            <ArticleImagePlaceholder />
          )}
          <div
            className={`absolute bottom-0 left-0 right-0 ${gradientHeight} pointer-events-none`}
            style={{
              background:
                "linear-gradient(to top, rgba(20, 22, 20, 0.8) 0%, transparent 100%)",
            }}
          />
        </div>

        <div className="mb-1 relative">
          <span
            className={`text-[#BED8C2] ${categorySize}`}
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 400,
              lineHeight: "1.71em",
              textShadow:
                "0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)",
            }}
          >
            {category}
          </span>
        </div>

        <h3
          className={`text-[#F3F4F6] mb-2 line-clamp-2 ${titleSize} group-hover:text-[#A2FE00] transition-colors duration-300 relative`}
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 500,
            lineHeight: "1.28em",
          }}
        >
          {title}
        </h3>

        <p
          className="text-[#595959] text-xs relative mt-auto"
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 400,
            fontSize: "12px",
            lineHeight: "1.67em",
          }}
        >
          {date}
        </p>

        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
          style={{
            background:
              "linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))",
            transformOrigin: "center",
          }}
        />
      </Link>
    </motion.div>
  );
}
