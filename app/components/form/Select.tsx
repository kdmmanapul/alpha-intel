'use client';

import React, { useState, useRef, useEffect } from "react";
import { UseFormRegisterReturn, FieldError } from "react-hook-form";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  register?: UseFormRegisterReturn;
  error?: FieldError;
  className?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  allowCustom?: boolean;
}

export default function Select({
  options,
  className = "",
  register,
  error,
  placeholder = "Select an option",
  value,
  onChange,
  allowCustom = false,
}: SelectProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedValue, setSelectedValue] = useState(value || "");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.value.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // If custom input is allowed and there's search term, keep it
        if (!allowCustom || !searchTerm) {
          setSearchTerm("");
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchTerm, allowCustom]);

  useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value);
      // Find the label for the selected value
      const option = options.find(opt => opt.value === value);
      if (option && !searchTerm) {
        setSearchTerm("");
      }
    }
  }, [value, options, searchTerm]);

  const handleSelect = (optionValue: string) => {
    setSelectedValue(optionValue);
    setSearchTerm("");
    setIsOpen(false);
    onChange?.(optionValue);
    register?.onChange?.({
      target: { value: optionValue, name: register.name },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);
    setIsOpen(true);

    if (allowCustom) {
      // For custom input, update the value immediately
      setSelectedValue(newValue);
      onChange?.(newValue);
      register?.onChange?.({
        target: { value: newValue, name: register.name },
      } as React.ChangeEvent<HTMLInputElement>);
    } else {
      // Clear selection when user starts typing
      if (selectedValue && newValue !== selectedValue) {
        setSelectedValue("");
        onChange?.("");
        register?.onChange?.({
          target: { value: "", name: register.name },
        } as React.ChangeEvent<HTMLInputElement>);
      }
    }
  };

  const handleInputFocus = () => {
    setIsFocused(true);
    setIsOpen(true);
  };

  const handleInputBlur = () => {
    setIsFocused(false);
  };

  const selectedOption = options.find(opt => opt.value === selectedValue);
  const displayValue = searchTerm || (selectedOption?.label) || selectedValue || "";
  const showFocusGlow = isFocused && !error;

  return (
    <div className={`w-full ${marginClasses}`} ref={dropdownRef}>
      <div
        className="relative rounded-lg transition-all duration-200"
        style={{
          background: error
            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(185, 28, 28, 0.1) 100%)'
            : showFocusGlow
              ? 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)'
              : 'transparent',
          padding: '1px',
          boxShadow: error
            ? '0px 0px 20px rgba(239, 68, 68, 0.2), 0px 0px 40px rgba(185, 28, 28, 0.1)'
            : showFocusGlow
              ? '0px 0px 20px rgba(162, 254, 0, 0.2), 0px 0px 40px rgba(0, 139, 1, 0.1)'
              : 'none',
        }}
      >
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            className={`w-full px-4 py-3 rounded-lg focus:outline-none font-space-grotesk text-sm placeholder:text-[#9CA3AF] text-white ${remainingClassName}`}
            style={{
              background: 'rgba(255, 255, 255, 0.11)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              boxShadow: isFocused
                ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.15), inset 0px 1px 2px rgba(0, 0, 0, 0.1)'
                : 'inset 0px 2px 4px rgba(0, 0, 0, 0.1), inset 0px 1px 2px rgba(0, 0, 0, 0.06)',
              border: error
                ? '1px solid rgba(239, 68, 68, 0.6)'
                : isFocused
                  ? '1px solid rgba(162, 254, 0, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              colorScheme: 'dark',
            }}
            value={displayValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            autoComplete="off"
          />
          <input
            type="hidden"
            {...register}
            value={selectedValue}
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-gray-400"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        {isOpen && filteredOptions.length > 0 && (
          <div
            className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-xl"
            style={{
              background: 'rgba(31, 41, 55, 0.95)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              maxHeight: '240px',
            }}
          >
            <div className="overflow-y-auto max-h-[240px] custom-scrollbar">
              {filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="w-full px-4 py-2.5 text-left text-sm font-space-grotesk text-white hover:bg-white/10 transition-colors"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(option.value);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isOpen && filteredOptions.length === 0 && searchTerm && !allowCustom && (
          <div
            className="absolute z-50 w-full mt-1 rounded-lg overflow-hidden shadow-xl"
            style={{
              background: 'rgba(31, 41, 55, 0.95)',
              backdropFilter: 'blur(23px)',
              WebkitBackdropFilter: 'blur(23px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div className="px-4 py-2.5 text-sm font-space-grotesk text-gray-400">
              No options found
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="ml-1.5 mt-1.5 text-xs text-red-400 font-space-grotesk">{error.message}</p>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(162, 254, 0, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(162, 254, 0, 0.5);
        }
      `}</style>
    </div>
  );
}
