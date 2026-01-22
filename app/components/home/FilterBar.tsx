"use client";

import FilterDropdown from "./FilterDropdown";
import { SORT_OPTIONS, DATE_FILTER_OPTIONS } from "@/lib/constants/filterOptions";
import type { SortValue, DateFilterValue } from "@/lib/constants/filterOptions";

interface FilterBarProps {
  sortBy: SortValue;
  dateFilter: DateFilterValue;
  showSortDropdown: boolean;
  showDateDropdown: boolean;
  onSortChange: (value: string) => void;
  onDateFilterChange: (value: string) => void;
  onSortDropdownToggle: () => void;
  onDateDropdownToggle: () => void;
}

export default function FilterBar({
  sortBy,
  dateFilter,
  showSortDropdown,
  showDateDropdown,
  onSortChange,
  onDateFilterChange,
  onSortDropdownToggle,
  onDateDropdownToggle,
}: FilterBarProps) {
  return (
    <div className="hidden lg:flex flex-col sm:flex-row gap-2 sm:gap-[10px] mb-5 w-full sm:w-auto sm:max-w-[521.66px]">
      <FilterDropdown
        label="Sort by"
        value={sortBy}
        options={SORT_OPTIONS}
        isOpen={showSortDropdown}
        onToggle={onSortDropdownToggle}
        onSelect={onSortChange}
        containerClassName="sort-dropdown-container"
      />
      <FilterDropdown
        label="Date"
        value={dateFilter}
        options={DATE_FILTER_OPTIONS}
        isOpen={showDateDropdown}
        onToggle={onDateDropdownToggle}
        onSelect={onDateFilterChange}
        containerClassName="date-dropdown-container"
      />
    </div>
  );
}
