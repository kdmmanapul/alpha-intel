import type { IconType } from "react-icons";
import { FiCalendar } from "react-icons/fi";

export default function QuestEmptyState({
  title,
  detail,
  icon: Icon = FiCalendar,
}: {
  title: string;
  detail?: string;
  icon?: IconType;
}) {
  return (
    <div className="col-span-full flex min-h-56 flex-col items-center justify-center rounded-lg border border-dashed border-white/10 p-8 text-center">
      <Icon className="mb-4 text-4xl text-[#595959]" />
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {detail && <p className="mt-2 text-sm text-[#9CA3AF]">{detail}</p>}
    </div>
  );
}
