import React from "react";

interface GradientBorderProps {
  children: React.ReactNode;
  borderWidth?: string;
  className?: string;
  innerClassName?: string;
}

export default function GradientBorder({
  children,
  borderWidth = "1.5px",
  className = "",
  innerClassName = "",
}: GradientBorderProps) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{
        background:
          "linear-gradient(113.18deg, rgba(255, 255, 255, 0.5) -5.09%, rgba(255, 255, 255, 0) 55.69%), linear-gradient(287.9deg, rgba(255, 255, 255, 0.5) -11.39%, rgba(255, 255, 255, 0) 19.35%)",
        padding: borderWidth,
      }}>
      <div className={`w-full h-full rounded-lg ${innerClassName}`}>{children}</div>
    </div>
  );
}
