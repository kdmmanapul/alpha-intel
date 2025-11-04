import React from "react";
import { UseFormRegisterReturn, FieldError } from "react-hook-form";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  register?: UseFormRegisterReturn;
  error?: FieldError;
}

export default function Input({ className = "", register, error, ...props }: InputProps) {
  // Extract margin classes (m-, mt-, mb-, ml-, mr-, mx-, my-)
  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const defaultClassName = `w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#77BC02] font-space-grotesk transition-all text-sm backdrop-blur-[23px] border-none text-white placeholder:text-[#9CA3AF] ${remainingClassName} bg-[#FFFFFF1C] ${
    error ? "ring-2 ring-red-500" : ""
  }`;

  return (
    <div className={`w-full ${marginClasses}`}>
      <input
        className={defaultClassName}
        style={{
          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1), 0px 1px 2px rgba(0, 0, 0, 0.06)",
        }}
        {...register}
        {...props}
      />
      {error && (
        <p className="ml-1.5 mt-1 text-xs text-red-400 font-space-grotesk">{error.message}</p>
      )}
    </div>
  );
}
