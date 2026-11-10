import Link from "next/link";
import type { ReactNode } from "react";

const font = "var(--font-space-grotesk), system-ui, sans-serif";

const primaryStyle = {
  background: "linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)",
  boxShadow:
    "0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)",
};

interface StatusScreenProps {
  code: string;
  title: string;
  message: string;
  /** Optional extra action rendered before "Back to Home" (e.g. a retry button). */
  action?: ReactNode;
}

/** Full-height status page shared by the 404 and error boundaries. */
export default function StatusScreen({ code, title, message, action }: StatusScreenProps) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-16">
      <div className="text-center max-w-md">
        <p
          className="text-[#A2FE00] text-sm tracking-[0.2em] mb-3"
          style={{ fontFamily: font, fontWeight: 500 }}
        >
          {code}
        </p>
        <h1
          className="text-white text-3xl mb-4"
          style={{ fontFamily: font, fontWeight: 700, lineHeight: "1.2em" }}
        >
          {title}
        </h1>
        <p
          className="text-[#9CA3AF] text-base mb-8"
          style={{ fontFamily: font, fontWeight: 400, lineHeight: "1.6em" }}
        >
          {message}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {action}
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-[10px] text-center text-[#090B09]"
            style={{ ...primaryStyle, fontFamily: font, fontWeight: 500, fontSize: "14px" }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function SecondaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-6 py-3 rounded-[10px] text-white border border-white/15 bg-white/5 hover:bg-white/10 transition-colors"
      style={{ fontFamily: font, fontWeight: 500, fontSize: "14px" }}
    >
      {children}
    </button>
  );
}
