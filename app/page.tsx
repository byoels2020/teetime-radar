"use client";

import Link from "next/link";
import { ArrowRight, Clock3, Eye, List, Map as MapIcon, MapPin, PlusCircle, ShieldCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FeedFilters } from "@/components/feed-filters";
import { TeeTimeCard } from "@/components/tee-time-card";
import { useMarketplace } from "@/components/marketplace-provider";

export default function Home() {
  const { teeTimes, filteredTeeTimes, resetFilters, setFilter, preferences } = useMarketplace();
  const [viewMode, setViewMode] = useState<"List" | "Map">("List");
  const [showWelcome, setShowWelcome] = useState(false);
  const mapCourses = useMemo(() => {
    const groups = new globalThis.Map<string, { course: string; neighborhood: string; count: number; minPrice: number; distance: number }>();
    filteredTeeTimes.forEach((teeTime) => {
      const existing = groups.get(teeTime.course);
      if (existing) {
        existing.count += 1;
        existing.minPrice = Math.min(existing.minPrice, teeTime.price);
        existing.distance = Math.min(existing.distance, teeTime.distance);
      } else {
        groups.set(teeTime.course, {
          course: teeTime.course,
          neighborhood: teeTime.neighborhood,
          count: 1,
          minPrice: teeTime.price,
          distance: teeTime.distance
        });
      }
    });
    return Array.from(groups.values());
  }, [filteredTeeTimes]);
  const bestMatch =
    filteredTeeTimes.find(
      (time) => time.distance <= preferences.maxDistance && matchesPreferredWindow(time.time, preferences.preferredTimeWindow)
    ) ??
    filteredTeeTimes[0] ??
    teeTimes.find((time) => time.status === "Available");
  const watchingCount = teeTimes.reduce((total, teeTime) => total + teeTime.watchers, 0);

  useEffect(() => {
    setShowWelcome(window.localStorage.getItem("teetime-radar-welcome-dismissed") !== "true");
  }, []);

  const dismissWelcome = () => {
    window.localStorage.setItem("teetime-radar-welcome-dismissed", "true");
    setShowWelcome(false);
  };

  return (
    <>
      <section className="mb-5 overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-premium lg:mb-6">
        <div className="grid gap-0 lg:grid-cols-[1fr_380px]">
          <div className="p-5 sm:p-7 lg:p-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-fairway-50 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-fairway-600">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fairway-500 opacity-70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-fairway-600" />
              </span>
              Live now
            </div>
            <h1 className="max-w-2xl text-3xl font-black tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Find your next tee time faster.
            </h1>
            <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-ink/65 sm:text-base">
              Find, post, and swap tee times near you before they disappear.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a
                href="#find"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-fairway-900 px-6 text-sm font-black text-white shadow-sm transition hover:bg-fairway-600"
              >
                See Live Tee Times
                <ArrowRight size={18} />
              </a>
              <Link
                href="/post"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 text-sm font-black text-ink transition hover:bg-fairway-50"
              >
                <PlusCircle size={18} />
                Post Tee Time
              </Link>
            </div>
          </div>
          <div className="border-t border-black/10 bg-fairway-900 p-5 text-white lg:border-l lg:border-t-0">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-white/55">Live Activity</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <HeroStat label="New drops" value="7" />
              <HeroStat label="Watching" value={`${watchingCount}`} />
            </div>
            <div className="mt-3 rounded-[1.5rem] bg-white/10 p-4">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-white/55">
                <Clock3 size={14} />
                Fastest window
              </p>
              <p className="mt-2 text-xl font-black">Before 10 AM</p>
              <p className="mt-1 text-sm font-semibold text-white/65">Prime morning slots are moving first.</p>
            </div>
            {bestMatch ? (
              <div className="mt-3 rounded-[1.5rem] bg-white p-4 text-ink">
                <p className="text-xs font-black uppercase tracking-wide text-fairway-600">Live pick</p>
                <h2 className="mt-1 text-lg font-black tracking-tight">{bestMatch.course}</h2>
                <p className="mt-1 text-sm font-bold text-ink/55">
                  {bestMatch.time} · {bestMatch.distance} mi · ${bestMatch.price}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {showWelcome ? (
        <section className="mb-5 rounded-[1.5rem] border border-black/10 bg-white p-3 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-black text-ink/70">
              <span className="rounded-full bg-fairway-900 px-3 py-1.5 text-white">How it works</span>
              <span>Find</span>
              <ArrowRight size={14} className="text-ink/30" />
              <span>Claim/Swap</span>
              <ArrowRight size={14} className="text-ink/30" />
              <span>Play</span>
            </div>
            <button onClick={dismissWelcome} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 text-ink/50">
              <X size={16} />
            </button>
          </div>
        </section>
      ) : null}

      <section className="mb-5 grid gap-3 sm:grid-cols-4">
        <Metric label="Tee Times Live" value={`${teeTimes.filter((time) => time.status === "Available").length}`} />
        <Metric label="New Today" value="7" />
        <Metric label="Golfers Watching" value={`${watchingCount}`} />
        <Metric label="Avg Drive" value="8.6 mi" />
      </section>
      <FeedFilters />
      <section className="grid gap-4 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="grid gap-4">
          {viewMode === "List" && bestMatch ? <BestMatch teeTime={bestMatch} /> : null}
          <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-fairway-600">Step 2</p>
              <h2 className="text-xl font-black tracking-tight">Pick a listing</h2>
              <p className="mt-1 text-sm font-semibold text-ink/50">Tap a card for details, or use Claim when it looks right.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-ink/55 shadow-sm">
                Last checked 30 sec ago
              </span>
              <div className="grid grid-cols-2 rounded-full border border-black/10 bg-white p-1 shadow-sm">
                {(["List", "Map"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-black ${
                      viewMode === mode ? "bg-fairway-900 text-white" : "text-ink/55"
                    }`}
                  >
                    {mode === "List" ? <List size={14} /> : <MapIcon size={14} />}
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {viewMode === "Map" ? (
            <MapView courses={mapCourses} onSelectCourse={(course) => setFilter("course", course)} />
          ) : filteredTeeTimes.length > 0 ? (
            filteredTeeTimes.map((teeTime) => <TeeTimeCard key={teeTime.id} teeTime={teeTime} />)
          ) : (
            <div className="rounded-[2rem] border border-black/10 bg-white p-6 text-center shadow-premium">
              <h3 className="text-xl font-black tracking-tight">No tee times match those filters.</h3>
              <p className="mt-2 text-sm font-semibold text-ink/55">
                Widen your radius, change the time, or create an alert and we will watch for you.
              </p>
              <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
                <button onClick={resetFilters} className="min-h-12 rounded-full bg-fairway-900 px-6 text-sm font-black text-white">
                  Reset Filters
                </button>
                <Link href="/alerts" className="inline-flex min-h-12 items-center justify-center rounded-full bg-fairway-50 px-6 text-sm font-black text-fairway-600">
                  Create Alert
                </Link>
              </div>
            </div>
          )}
        </div>
        <aside className="hidden rounded-[2rem] border border-black/10 bg-fairway-900 p-5 text-white shadow-premium lg:block">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-white/55">Live activity</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight">What’s moving today</h2>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Morning slots are moving fastest. If nothing fits, create an alert and TeeTime Radar will keep watching.
          </p>
          <div className="mt-5 space-y-3">
            {[
              "Morning slots are moving fastest",
              "RiverPines has the most activity today",
              "Weekend times within 10 miles are 83% claimed"
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 rounded-2xl bg-white/10 p-3 text-sm font-bold text-white/80">
                <ShieldCheck size={16} />
                {item}
              </p>
            ))}
          </div>
          <Link
            href="/alerts"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-black text-fairway-900"
          >
            Create Alert
            <ArrowRight size={16} />
          </Link>
        </aside>
      </section>
    </>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white/10 p-4">
      <p className="text-2xl font-black leading-none">{value}</p>
      <p className="mt-2 text-xs font-black uppercase tracking-wide text-white/50">{label}</p>
    </div>
  );
}

function BestMatch({
  teeTime
}: {
  teeTime: { course: string; date: string; time: string; distance: number; players: number; price: number; watchers: number };
}) {
  return (
    <section className="rounded-[1.75rem] border border-fairway-500/20 bg-fairway-50 p-4 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-fairway-600">Best match for you</p>
          <h2 className="mt-1 text-xl font-black tracking-tight">{teeTime.course}</h2>
          <p className="mt-1 text-sm font-bold text-ink/60">
            Prime morning slot · {teeTime.date} at {teeTime.time} · {teeTime.distance} mi
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-black text-ink/60">
          <Eye size={16} className="text-fairway-600" />
          {teeTime.watchers} watching · ${teeTime.price}
        </div>
      </div>
    </section>
  );
}

function MapView({
  courses,
  onSelectCourse
}: {
  courses: { course: string; neighborhood: string; count: number; minPrice: number; distance: number }[];
  onSelectCourse: (course: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-premium">
      <div className="relative min-h-[420px] bg-[radial-gradient(circle_at_25%_20%,rgba(245,192,68,0.22),transparent_10rem),linear-gradient(135deg,#eaf5ed,#f9fbf8)] p-4">
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(13,61,40,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(13,61,40,0.08)_1px,transparent_1px)] [background-size:42px_42px]" />
        <div className="relative z-10 mb-3 flex items-center justify-between rounded-3xl bg-white/90 p-3 shadow-sm backdrop-blur">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-fairway-600">Atlanta radar map</p>
            <p className="text-sm font-bold text-ink/55">Fake map preview, real marketplace state.</p>
          </div>
          <span className="rounded-full bg-fairway-900 px-3 py-1 text-xs font-black text-white">{courses.length} courses</span>
        </div>
        <div className="relative z-10 grid gap-3 sm:grid-cols-2">
          {courses.length > 0 ? (
            courses.map((course, index) => (
              <button
                key={course.course}
                onClick={() => onSelectCourse(course.course)}
                className="rounded-3xl border border-black/10 bg-white/95 p-4 shadow-sm backdrop-blur transition hover:-translate-y-0.5"
                style={{ marginTop: index % 2 === 0 ? 0 : 24 }}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-fairway-900 text-white">
                    <MapPin size={18} />
                  </span>
                  <span className="rounded-full bg-flag/20 px-3 py-1 text-xs font-black text-ink/70">
                    {course.count} live
                  </span>
                </div>
                <h3 className="text-lg font-black tracking-tight">{course.course}</h3>
                <p className="mt-1 text-sm font-bold text-ink/55">{course.neighborhood}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-black">
                  <p className="rounded-2xl bg-fairway-50 p-3 text-fairway-600">{course.distance.toFixed(1)} mi</p>
                  <p className="rounded-2xl bg-[#fbfdfb] p-3">from ${course.minPrice}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-3xl bg-white p-5 text-sm font-bold text-ink/55">No pins match the current filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-4 shadow-sm">
      <span className="block text-xs font-bold uppercase tracking-wide text-ink/45">{label}</span>
      <span className="text-xl font-black">{value}</span>
    </div>
  );
}

function matchesPreferredWindow(time: string, window: string) {
  if (window === "Any time") return true;
  const match = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (!match) return true;
  const hourValue = Number(match[1]);
  const period = match[3].toUpperCase();
  const hour = period === "AM" ? (hourValue === 12 ? 0 : hourValue) : hourValue === 12 ? 12 : hourValue + 12;
  if (window === "Morning") return hour >= 5 && hour < 11;
  if (window === "Midday") return hour >= 11 && hour < 15;
  if (window === "Twilight") return hour >= 15;
  return true;
}
