'use client';

import React, { useState } from "react";
import { motion } from "framer-motion";

export default function PrimaryButton({
  className = "",
  style,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const [isHovered, setIsHovered] = useState(false);
  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const defaultClassName = `w-full py-2.5 text-sm font-space-grotesk text-[#090B09] font-medium rounded-lg transition-all relative overflow-hidden ${remainingClassName} ${
    disabled ? "opacity-50 cursor-not-allowed" : ""
  }`;

  const defaultStyle: React.CSSProperties = {
    background: disabled
      ? "linear-gradient(84.69deg, #666666 -48.51%, #888888 100.43%)"
      : "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
    boxShadow: disabled
      ? "none"
      : isHovered
        ? "0px -2px 1px 0px #276700 inset, 0px 1px 1px 0px rgba(255, 255, 255, 0.5) inset, 0px 0px 0px 2px rgba(212, 255, 185, 0.25), 0px 4px 20px rgba(162, 254, 0, 0.35)"
        : "0px -2px 1px 0px #276700 inset, 0px 1px 1px 0px #FFFFFF66 inset, 0px 0px 0px 2px #D4FFB92E",
    ...style,
  };

  return (
    <motion.div
      className={`w-full rounded-[10px] p-px pt-[3px] px-[4px] ${marginClasses}`}
      style={{
        background: "linear-gradient(0deg, #318200 0%, #2D7302 100%)",
      }}
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      onHoverStart={() => !disabled && setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <button
        className={defaultClassName}
        style={defaultStyle}
        disabled={disabled}
        {...props}
      >
        {/* Shimmer overlay on hover */}
        {!disabled && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ x: '-100%', opacity: 0 }}
            animate={{
              x: isHovered ? '100%' : '-100%',
              opacity: isHovered ? 1 : 0,
            }}
            transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.35) 50%, transparent 100%)',
            }}
          />
        )}
        <span className="relative z-10">{children}</span>
      </button>
    </motion.div>
  );
}
