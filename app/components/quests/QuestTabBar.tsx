import type { IconType } from "react-icons";

export interface QuestTab<T extends string> {
  id: T;
  label: string;
  icon: IconType;
}

export default function QuestTabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<QuestTab<T>>;
  active: T;
  onChange: (tab: T) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-1 rounded-md border border-white/10 bg-black/20 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex h-12 min-w-0 flex-col items-center justify-center gap-1 rounded px-1 text-[10px] font-medium transition-colors sm:h-10 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${
            active === tab.id
              ? "bg-[#A2FE00] text-[#090B09]"
              : "text-[#9CA3AF] hover:text-white"
          }`}
        >
          <tab.icon />
          {tab.label}
        </button>
      ))}
    </div>
  );
}
