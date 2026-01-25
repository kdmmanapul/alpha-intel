"use client";

interface KPICardProps {
  label: string;
  value: string | number;
  colorClass?: string;
  subValue?: string;
}

export default function KPICard({ label, value, colorClass = "text-white", subValue }: KPICardProps) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <p className="text-xs text-gray-400 font-space-grotesk mb-2">{label}</p>
      <p className={`text-2xl font-bold font-space-grotesk ${colorClass}`}>
        {value}
      </p>
      {subValue && (
        <p className="text-xs text-gray-500 font-space-grotesk mt-1">{subValue}</p>
      )}
    </div>
  );
}
