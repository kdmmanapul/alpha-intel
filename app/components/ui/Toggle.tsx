"use client";

import { motion } from "framer-motion";

interface ToggleOption {
  value: string;
  label: string;
}

interface ToggleProps {
  options: [ToggleOption, ToggleOption];
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
}

export default function Toggle({ options, value, onChange, error }: ToggleProps) {
  const selectedIndex = options.findIndex((opt) => opt.value === value);

  return (
    <div>
      <div
        className="relative flex p-1 rounded-lg"
        style={{
          background: "rgba(255, 255, 255, 0.06)",
          border: error
            ? "1px solid rgba(239, 68, 68, 0.6)"
            : "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        {selectedIndex !== -1 && (
          <motion.div
            className="absolute top-1 bottom-1 rounded-md"
            style={{
              width: "calc(50% - 4px)",
              background:
                "linear-gradient(135deg, rgba(162, 254, 0, 0.2) 0%, rgba(0, 139, 1, 0.15) 100%)",
              border: "1px solid rgba(162, 254, 0, 0.3)",
              boxShadow:
                "0 0 12px rgba(162, 254, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            }}
            initial={false}
            animate={{
              x: selectedIndex === 0 ? 0 : "calc(100% + 4px)",
            }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 35,
            }}
          />
        )}

        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className="relative flex-1 py-2 px-4 text-sm font-medium font-space-grotesk rounded-md transition-colors z-10"
            style={{
              color: value === option.value ? "#A2FE00" : "#9CA3AF",
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      {error && (
        <p className="ml-1.5 mt-1.5 text-xs text-red-400 font-space-grotesk">
          {error}
        </p>
      )}
    </div>
  );
}
