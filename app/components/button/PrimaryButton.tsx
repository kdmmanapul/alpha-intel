import React from "react";

export default function PrimaryButton({
  className = "",
  style,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const marginRegex = /(m[xy]?-|mt-|mb-|ml-|mr-)\S+/g;
  const marginClasses = className.match(marginRegex)?.join(" ") || "";
  const remainingClassName = className.replace(marginRegex, "").trim();

  const defaultClassName = `w-full py-2.5 text-sm font-space-grotesk text-[#090B09] font-medium rounded-lg transition-all ${remainingClassName} ${
    disabled ? "opacity-50 cursor-not-allowed" : ""
  }`;

  const defaultStyle: React.CSSProperties = {
    background: disabled
      ? "linear-gradient(84.69deg, #666666 -48.51%, #888888 100.43%)"
      : "linear-gradient(84.69deg, #008B01 -48.51%, #9BF401 100.43%)",
    boxShadow: disabled
      ? "none"
      : "0px -2px 1px 0px #276700 inset, 0px 1px 1px 0px #FFFFFF66 inset, 0px 0px 0px 2px #D4FFB92E",
    ...style,
  };

  return (
    <div
      className={`w-full rounded-[10px] p-px pt-[3px] px-[4px] ${marginClasses}`}
      style={{
        background: "linear-gradient(0deg, #318200 0%, #2D7302 100%)",
      }}>
      <button className={defaultClassName} style={defaultStyle} disabled={disabled} {...props}>
        {children}
      </button>
    </div>
  );
}
