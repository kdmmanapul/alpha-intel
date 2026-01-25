'use client';

import React, { useState } from "react";
import { UseFormRegisterReturn, FieldError } from "react-hook-form";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  register?: UseFormRegisterReturn;
  error?: FieldError;
}

export default function Input({ className = "", register, error, onFocus, onBlur, ...props }: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const defaultClassName = `w-full px-4 py-3 rounded-lg focus:outline-none font-space-grotesk text-sm text-white placeholder:text-[#9CA3AF] ${remainingClassName}`;

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    register?.onBlur?.(e);
    onBlur?.(e);
  };

  return (
    <div className={`w-full ${marginClasses}`}>
      <div
        className="relative rounded-lg transition-all duration-200"
        style={{
          background: isFocused
            ? 'linear-gradient(135deg, rgba(162, 254, 0, 0.15) 0%, rgba(0, 139, 1, 0.1) 100%)'
            : 'transparent',
          padding: '1px',
          boxShadow: isFocused
            ? '0px 0px 20px rgba(162, 254, 0, 0.2), 0px 0px 40px rgba(0, 139, 1, 0.1)'
            : 'none',
        }}
      >
        <input
          className={`${defaultClassName} ${error ? "ring-2 ring-red-500" : ""}`}
          style={{
            background: 'rgba(255, 255, 255, 0.11)',
            backdropFilter: 'blur(23px)',
            WebkitBackdropFilter: 'blur(23px)',
            boxShadow: isFocused
              ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.15), inset 0px 1px 2px rgba(0, 0, 0, 0.1)'
              : 'inset 0px 2px 4px rgba(0, 0, 0, 0.1), inset 0px 1px 2px rgba(0, 0, 0, 0.06)',
            border: isFocused
              ? '1px solid rgba(162, 254, 0, 0.4)'
              : error
                ? '1px solid rgba(239, 68, 68, 0.6)'
                : '1px solid rgba(255, 255, 255, 0.08)',
            transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            colorScheme: 'dark',
          }}
          {...register}
          {...props}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      </div>
      {error && (
        <p className="ml-1.5 mt-1.5 text-xs text-red-400 font-space-grotesk">{error.message}</p>
      )}
    </div>
  );
}
