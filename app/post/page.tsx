"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, Clock3, DollarSign, Flag, MapPin, Send, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useMarketplace } from "@/components/marketplace-provider";
import type { TeeTimeType } from "@/lib/data";

const steps = ["Course", "Details", "Intent", "Review"];
const stepHelp = [
  "Choose where the tee time is.",
  "Add date, time, players, and price.",
  "Tell golfers what you want to do with it.",
  "Review before it goes live."
];
const popularCourses = [
  { course: "Bobby Jones Golf Course", neighborhood: "Buckhead", distance: "4.6" },
  { course: "RiverPines Golf", neighborhood: "Johns Creek", distance: "18.4" },
  { course: "Steel Canyon Golf Club", neighborhood: "Sandy Springs", distance: "11.2" },
  { course: "Fox Creek Golf Course", neighborhood: "Smyrna", distance: "14.6" },
  { course: "Legacy Golf Links", neighborhood: "Smyrna", distance: "16.3" }
];

export default function PostPage() {
  const { courses, postTeeTime } = useMarketplace();
  const [step, setStep] = useState(0);
  const [course, setCourse] = useState("Bobby Jones Golf Course");
  const [neighborhood, setNeighborhood] = useState("Buckhead");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [players, setPlayers] = useState("2");
  const [price, setPrice] = useState("72");
  const [distance, setDistance] = useState("5");
  const [type, setType] = useState<TeeTimeType>("Posted by Golfer");
  const [note, setNote] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [published, setPublished] = useState(false);

  const canContinue = useMemo(() => {
    if (step === 0) return course.trim() && neighborhood.trim() && distance;
    if (step === 1) return date && time && players && price;
    if (step === 2) return type && note.trim().length > 8;
    return true;
  }, [course, date, distance, neighborhood, note, players, price, step, time, type]);

  const publish = () => {
    if (published) return;
    if (!course.trim() || !neighborhood.trim() || !date || !time || !players || !price || !distance || note.trim().length <= 8) {
      return;
    }
    postTeeTime({
      course,
      neighborhood,
      date,
      time,
      players: Number(players),
      price: Number(price),
      distance: Number(distance),
      type,
      note
    });
    setPublished(true);
    setSuccessOpen(true);
  };

  return (
    <>
      <PageHeader
        eyebrow="Post Tee Time"
        title="Turn an unused tee time into an opportunity."
        description="Post it, fill open spots, or request a swap in under a minute."
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <section className="rounded-[2rem] border border-black/10 bg-white p-4 shadow-premium sm:p-6">
          <div className="mb-5 grid grid-cols-4 gap-2">
            {steps.map((label, index) => (
              <button
                key={label}
                onClick={() => setStep(index)}
                className={`rounded-2xl px-2 py-3 text-xs font-black transition ${
                  step === index ? "bg-fairway-900 text-white" : "bg-fairway-50 text-fairway-600"
                }`}
              >
                <span className="block text-[10px] uppercase tracking-wide">Step {index + 1}</span>
                {label}
              </button>
            ))}
          </div>
          <p className="mb-4 rounded-2xl bg-fairway-50 px-4 py-3 text-sm font-bold text-fairway-600">
            {stepHelp[step]}
          </p>

          {step === 0 ? (
            <div>
              <p className="mb-3 text-sm font-semibold text-ink/55">
                Start with the course. We’ll help you build the listing from there.
              </p>
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {popularCourses.map((item) => (
                  <button
                    key={item.course}
                    onClick={() => {
                      setCourse(item.course);
                      setNeighborhood(item.neighborhood);
                      setDistance(item.distance);
                    }}
                    className="min-h-10 shrink-0 rounded-full border border-black/10 bg-white px-4 text-xs font-black text-ink/65 transition hover:bg-fairway-50"
                  >
                    {item.course.replace(" Golf Course", "").replace(" Golf Club", "")}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field icon={<Flag size={17} />} label="Search or enter course">
                  <input
                    value={course}
                    onChange={(event) => {
                      const value = event.target.value;
                      setCourse(value);
                      const match = popularCourses.find((item) => item.course === value);
                      if (match) {
                        setNeighborhood(match.neighborhood);
                        setDistance(match.distance);
                      }
                    }}
                    list="course-options"
                    className="w-full bg-transparent font-bold outline-none"
                  />
                  <datalist id="course-options">
                    {Array.from(new Set([...courses.filter((courseName) => courseName !== "Any course"), ...popularCourses.map((item) => item.course)])).map((courseName) => (
                      <option key={courseName} value={courseName} />
                    ))}
                  </datalist>
                </Field>
                <Field icon={<MapPin size={17} />} label="Location">
                  <input
                    value={neighborhood}
                    onChange={(event) => setNeighborhood(event.target.value)}
                    className="w-full bg-transparent font-bold outline-none"
                  />
                </Field>
                <Field icon={<MapPin size={17} />} label="Distance miles">
                  <input
                    value={distance}
                    onChange={(event) => setDistance(event.target.value)}
                    type="number"
                    min="0"
                    step="0.1"
                    className="w-full bg-transparent font-bold outline-none"
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field icon={<CalendarDays size={17} />} label="Date">
                <input
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  type="date"
                  className="w-full bg-transparent font-bold outline-none"
                />
              </Field>
              <Field icon={<Clock3 size={17} />} label="Time">
                <input
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  type="time"
                  className="w-full bg-transparent font-bold outline-none"
                />
              </Field>
              <Field icon={<Users size={17} />} label="Players">
                <select
                  value={players}
                  onChange={(event) => setPlayers(event.target.value)}
                  className="w-full bg-transparent font-bold outline-none"
                >
                  <option value="1">1 player</option>
                  <option value="2">2 players</option>
                  <option value="3">3 players</option>
                  <option value="4">4 players</option>
                </select>
              </Field>
              <Field icon={<DollarSign size={17} />} label="Price per player">
                <input
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  type="number"
                  min="0"
                  className="w-full bg-transparent font-bold outline-none"
                />
              </Field>
            </div>
          ) : null}

          {step === 2 ? (
            <div>
              <div className="grid gap-3 sm:grid-cols-3">
                {(["Posted by Golfer", "Swap Request", "Open"] as TeeTimeType[]).map((option) => (
                  <button
                    key={option}
                    onClick={() => setType(option)}
                    className={`rounded-3xl border p-4 text-left transition ${
                      type === option ? "border-fairway-600 bg-fairway-50" : "border-black/10 bg-white"
                    }`}
                  >
                    <p className="text-sm font-black">{option}</p>
                    <p className="mt-2 text-xs font-semibold leading-5 text-ink/50">
                      {option === "Swap Request"
                        ? "Trade into a better slot."
                        : option === "Open"
                          ? "Course-style inventory."
                          : "Fill your group quickly."}
                    </p>
                  </button>
                ))}
              </div>
              <label className="mt-3 block rounded-3xl border border-black/10 bg-[#fbfdfb] p-4">
                <span className="mb-2 block text-xs font-black uppercase tracking-wide text-ink/45">Marketplace note</span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={5}
                  placeholder="Add cart details, group vibe, swap preference, cancellation window, or anything golfers should know."
                  className="w-full resize-none bg-transparent text-sm font-medium leading-6 outline-none placeholder:text-ink/35"
                />
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="rounded-[2rem] border border-black/10 bg-[#fbfdfb] p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-fairway-600">Review</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">{course}</h2>
              <p className="mt-1 text-sm font-bold text-ink/55">{neighborhood} · {distance} mi away</p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Review label="Date" value={date || "Choose date"} />
                <Review label="Time" value={time || "Choose time"} />
                <Review label="Players" value={players} />
                <Review label="Price" value={`$${price}`} />
              </div>
              <p className="mt-4 rounded-3xl bg-white p-4 text-sm font-semibold leading-6 text-ink/65">
                {note || "Add a note before publishing."}
              </p>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <button
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                className="min-h-12 rounded-full border border-black/10 bg-white px-6 text-sm font-black text-ink"
              >
                Back
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button
                disabled={!canContinue}
                onClick={() => setStep((current) => Math.min(3, current + 1))}
                className="min-h-12 rounded-full bg-fairway-900 px-6 text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-ink/15"
              >
                Continue
              </button>
            ) : (
              <button
                disabled={!canContinue || published}
                onClick={publish}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-fairway-900 px-6 text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-ink/15"
              >
                <Send size={17} />
                {published ? "Published" : "Publish Tee Time"}
              </button>
            )}
          </div>
        </section>

        <aside className="rounded-[2rem] border border-black/10 bg-fairway-900 p-5 text-white shadow-premium">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-white/55">What golfers will see</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-white/65">Your listing updates live as you fill this out.</p>
          <div className="mt-4 rounded-[2rem] bg-white p-4 text-ink">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-fairway-900 px-3 py-1 text-xs font-black text-white">{type}</span>
              <span className="rounded-full bg-flag/20 px-3 py-1 text-xs font-black">New drop</span>
            </div>
            <h2 className="text-xl font-black tracking-tight">{course}</h2>
            <p className="mt-1 text-sm font-bold text-ink/55">{neighborhood} · {distance} mi</p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-black">
              <p className="rounded-2xl bg-fairway-50 p-3">{date || "Add date"}</p>
              <p className="rounded-2xl bg-fairway-50 p-3">{time || "Add time"}</p>
              <p className="rounded-2xl bg-[#fbfdfb] p-3">{players} players</p>
              <p className="rounded-2xl bg-[#fbfdfb] p-3">${price}</p>
            </div>
            <p className="mt-4 text-sm font-semibold leading-6 text-ink/65">
              {note || "Your preview updates as you build the listing."}
            </p>
          </div>
          <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm font-semibold leading-6 text-white/70">
            <p className="font-black text-white">What happens next?</p>
            <p className="mt-2">Your tee time appears in the live feed. Golfers can request it, message you, or offer a swap. You stay in control before anything is confirmed.</p>
          </div>
          <p className="mt-4 rounded-2xl bg-white/10 p-4 text-sm font-semibold leading-6 text-white/70">
            TeeTime Radar helps golfers coordinate. Always follow the course’s booking and cancellation rules.
          </p>
        </aside>
      </div>

      {successOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/45 p-3 backdrop-blur-sm sm:place-items-center">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-5 shadow-premium">
            <CheckCircle2 className="text-fairway-600" size={34} />
            <h2 className="mt-3 text-2xl font-black tracking-tight">Your tee time is now live.</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-ink/60">
              It has been added to the top of the Live Feed and saved in this browser.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                onClick={() => setSuccessOpen(false)}
                className="min-h-12 rounded-full border border-black/10 bg-white px-5 text-sm font-black"
              >
                Keep editing
              </button>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-fairway-900 px-5 text-sm font-black text-white"
              >
                View Live Feed
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-h-20 items-center gap-3 rounded-3xl border border-black/10 bg-[#fbfdfb] px-4 transition hover:border-fairway-500/40 hover:bg-fairway-50/50">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-fairway-50 text-fairway-600">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-black uppercase tracking-wide text-ink/45">{label}</span>
        {children}
      </span>
    </label>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3">
      <p className="text-[10px] font-black uppercase tracking-wide text-ink/35">{label}</p>
      <p className="mt-1 text-sm font-black">{value}</p>
    </div>
  );
}
