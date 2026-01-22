"use client";

import { FONT_FAMILY } from "@/lib/constants/styles";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  value: string;
  options: readonly FilterOption[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (value: string) => void;
  containerClassName?: string;
}

export default function FilterDropdown({
  label,
  value,
  options,
  isOpen,
  onToggle,
  onSelect,
  containerClassName = "",
}: FilterDropdownProps) {
  const selectedLabel =
    options.find((opt) => opt.value === value)?.label || options[0]?.label;

  return (
    <div className={`relative flex-1 ${containerClassName}`}>
      <button
        onClick={onToggle}
        className="w-full px-[18px] py-0 rounded-[10px] flex items-center justify-between"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.11)",
          backdropFilter: "blur(23px)",
          border: "1px solid",
          borderImage:
            "linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1",
          height: "40px",
          cursor: "pointer",
        }}
      >
        <span
          className="text-[#D1D5DB]"
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 400,
            fontSize: "14px",
            lineHeight: "1.43em",
          }}
        >
          {label}: {selectedLabel}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#D1D5DB"
          strokeWidth="2"
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-1 rounded-[10px] z-10 overflow-hidden"
          style={{
            backgroundColor: "rgba(20, 22, 20, 0.95)",
            backdropFilter: "blur(23px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.3)",
          }}
        >
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => onSelect(option.value)}
              className="w-full px-[18px] py-2.5 text-left hover:bg-white/5 transition-colors"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: value === option.value ? 500 : 400,
                fontSize: "14px",
                lineHeight: "1.43em",
                color: value === option.value ? "#A2FE00" : "#D1D5DB",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
