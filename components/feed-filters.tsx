"use client";

import { CalendarDays, ChevronDown, Clock3, Flag, MapPinned, Search, SlidersHorizontal, Users } from "lucide-react";
import { useState } from "react";
import { useMarketplace, type FeedFiltersState } from "@/components/marketplace-provider";
import type { SortOption } from "@/lib/data";

export function FeedFilters() {
  const { courses, filters, setFilter, resetFilters, filteredTeeTimes } = useMarketplace();
  const [moreOpen, setMoreOpen] = useState(false);

  const quickChips = [
    { label: "This weekend", action: () => setFilter("date", "This weekend") },
    { label: "Before 10 AM", action: () => setFilter("timeWindow", "Morning") },
    { label: "Within 10 miles", action: () => setFilter("radius", "10 miles") },
    { label: "2-4 players", action: () => setFilter("players", "2-4") },
    { label: "Best deals", action: () => setFilter("sort", "Cheapest") },
    { label: "Open now", action: () => setFilter("availability", "Open now") }
  ];

  return (
    <section id="find" className="mb-5 rounded-[1.75rem] border border-black/10 bg-white/95 p-3 shadow-soft backdrop-blur lg:p-4">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-2 text-sm font-black">
            <Search size={18} className="text-fairway-600" />
            Find a tee time
          </div>
          <p className="mt-1 text-xs font-semibold text-ink/45">{filteredTeeTimes.length} tee times found</p>
        </div>
        <button onClick={resetFilters} className="min-h-9 shrink-0 rounded-full bg-fairway-50 px-4 text-xs font-black text-fairway-600">
          Reset
        </button>
      </div>

      <label className="mb-3 flex min-h-14 items-center gap-3 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 transition focus-within:border-fairway-500/50">
        <Search size={18} className="text-fairway-600" />
        <input
          value={filters.query}
          onChange={(event) => setFilter("query", event.target.value)}
          placeholder="Search course or area"
          className="w-full bg-transparent text-sm font-bold text-ink outline-none placeholder:text-ink/35"
        />
      </label>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {quickChips.map((chip) => (
          <button
            key={chip.label}
            onClick={chip.action}
            className="min-h-9 shrink-0 rounded-full border border-black/10 bg-white px-4 text-xs font-black text-ink/65 transition hover:bg-fairway-50"
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Select icon={<MapPinned size={16} />} label="Radius" value={filters.radius} onChange={(value) => setFilter("radius", value)} values={["Any radius", "5 miles", "10 miles", "15 miles", "25 miles", "50 miles"]} />
        <Select icon={<CalendarDays size={16} />} label="Day" value={filters.date} onChange={(value) => setFilter("date", value)} values={["Any date", "Today", "Tomorrow", "This weekend"]} />
        <Select icon={<Clock3 size={16} />} label="Time" value={filters.timeWindow} onChange={(value) => setFilter("timeWindow", value)} values={["Any time", "Morning", "Midday", "Twilight"]} />
        <Select icon={<Users size={16} />} label="Players" value={filters.players} onChange={(value) => setFilter("players", value)} values={["Any", "1", "2", "3", "4", "2-4"]} />
      </div>

      <button
        onClick={() => setMoreOpen((open) => !open)}
        className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-fairway-50 px-4 text-xs font-black text-fairway-600"
      >
        <SlidersHorizontal size={15} />
        {moreOpen ? "Hide filters" : "More filters"}
      </button>

      {moreOpen ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Select
            icon={<ChevronDown size={16} />}
            label="Sort"
            value={filters.sort}
            onChange={(value) => setFilter("sort", value)}
            values={["Best match", "Soonest", "Closest", "Cheapest", "Most watched"] satisfies SortOption[]}
          />
          <Select icon={<Flag size={16} />} label="Course" value={filters.course} onChange={(value) => setFilter("course", value)} values={courses} />
          <Select
            icon={<ChevronDown size={16} />}
            label="Max price"
            value={filters.maxPrice}
            onChange={(value) => setFilter("maxPrice", value)}
            values={["Any price", "$50", "$75", "$100", "$125"]}
          />
          <Select
            icon={<Flag size={16} />}
            label="Listing type"
            value={filters.listingType}
            onChange={(value) => setFilter("listingType", value)}
            values={["Any", "Open", "Posted by Golfer", "Swap Request"]}
          />
        </div>
      ) : null}
    </section>
  );
}

function Select({
  icon,
  label,
  value,
  onChange,
  values
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: FeedFiltersState[keyof FeedFiltersState]) => void;
  values: string[];
}) {
  return (
    <label className="flex min-h-16 items-center gap-3 rounded-2xl border border-black/10 bg-[#fbfdfb] px-3 transition hover:border-fairway-500/40 hover:bg-fairway-50/50">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-fairway-50 text-fairway-600">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-black uppercase tracking-wide text-ink/45">{label}</span>
        <span className="flex items-center gap-2">
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="w-full appearance-none bg-transparent text-sm font-black text-ink outline-none"
          >
            {values.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <ChevronDown className="shrink-0 text-ink/35" size={16} />
        </span>
      </span>
    </label>
  );
}
