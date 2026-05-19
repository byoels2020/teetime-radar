"use client";

import { Clock3, Flag, MapPin, Pencil, ShieldCheck, Star, Trophy } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useMarketplace } from "@/components/marketplace-provider";
import type { NotificationPreference, UserPreferences } from "@/lib/data";

export default function ProfilePage() {
  const {
    savedListings,
    claimedListings,
    postedListings,
    alerts,
    swaps,
    messagesSent,
    reportsMade,
    preferences,
    updatePreferences
  } = useMarketplace();
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [toast, setToast] = useState("");
  const stats = [
    { label: "Saved", value: savedListings.length },
    { label: "Claimed", value: claimedListings.length },
    { label: "Posted", value: postedListings.length },
    { label: "Swaps", value: swaps.length },
    { label: "Alerts", value: alerts.filter((alert) => alert.active).length },
    { label: "Messages", value: messagesSent },
    { label: "Reports", value: reportsMade },
    { label: "Response", value: "96%" }
  ];

  const savePreferences = () => {
    updatePreferences(draft);
    setEditOpen(false);
    setToast("Preferences saved.");
    window.setTimeout(() => setToast(""), 2200);
  };

  return (
    <>
      <PageHeader
        eyebrow="Profile"
        title="Your golfer profile."
        description="Saved tee times, alerts, preferences, and trust signals in one calm place."
      />
      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <section className="rounded-[2rem] border border-black/10 bg-white p-5 text-center shadow-premium">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-fairway-900 text-3xl font-black text-white">BY</div>
          <h2 className="mt-4 text-2xl font-black">Brandon Y.</h2>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm font-bold text-ink/55">
            <MapPin size={15} /> Atlanta, GA
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-fairway-50 px-4 py-2 text-sm font-black text-fairway-600">
            <ShieldCheck size={16} /> Verified golfer
          </div>
          <div className="mt-4 rounded-3xl bg-fairway-900 p-4 text-left text-white">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-white/50">Trust score</p>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-4xl font-black">94</p>
              <Trophy className="text-flag" size={28} />
            </div>
            <p className="mt-2 text-sm font-semibold leading-6 text-white/70">
              Verified phone, reliable poster, fast replies, and course-policy-friendly activity.
            </p>
          </div>
          <button
            onClick={() => {
              setDraft(preferences);
              setEditOpen(true);
            }}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-fairway-900 text-sm font-black text-white"
          >
            <Pencil size={16} /> Edit Profile
          </button>
        </section>
        <section className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-premium">
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-sm font-bold text-ink/50">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Favorite courses">
              <div className="flex flex-wrap gap-2">
                {preferences.favoriteCourses.map((course) => (
                  <span key={course} className="inline-flex items-center gap-2 rounded-full bg-fairway-50 px-4 py-2 text-sm font-black text-fairway-600">
                    <Flag size={15} /> {course}
                  </span>
                ))}
              </div>
            </Panel>
            <Panel title="Marketplace reliability">
              <Reliability icon={<ShieldCheck size={16} />} label="Verified phone" value="Complete" />
              <Reliability icon={<Clock3 size={16} />} label="Avg response" value="5 min" />
              <Reliability icon={<Star size={16} />} label="Golfer rating" value="4.9" />
            </Panel>
          </div>
          <Panel title="Saved listings">
            <div className="grid gap-3">
              {savedListings.length > 0 ? (
                savedListings.map((listing) => (
                  <div key={listing.id} className="rounded-3xl bg-[#fbfdfb] p-4">
                    <p className="font-black">{listing.course}</p>
                    <p className="mt-1 text-sm font-semibold text-ink/55">
                      {listing.date} · {listing.time} · {listing.players} players · ${listing.price}
                    </p>
                  </div>
                ))
              ) : (
                <p className="rounded-3xl bg-[#fbfdfb] p-4 text-sm font-semibold text-ink/55">
                  Save a tee time from the Live Feed to build your watchlist.
                </p>
              )}
            </div>
          </Panel>
          <Panel title="Playing preferences">
            <div className="grid gap-3 sm:grid-cols-2">
              <Pref label="Home course" value={preferences.homeCourse} />
              <Pref label="Max distance" value={`${preferences.maxDistance} mi`} />
              <Pref label="Preferred time" value={preferences.preferredTimeWindow} />
              <Pref label="Group size" value={preferences.preferredGroupSize} />
              <Pref label="Notifications" value={preferences.notificationPreference} />
            </div>
          </Panel>
        </section>
      </div>

      {editOpen ? (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/45 p-3 backdrop-blur-sm sm:place-items-center">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-5 shadow-premium">
            <h2 className="text-xl font-black tracking-tight">Edit preferences</h2>
            <div className="mt-4 grid gap-2">
              <input value={draft.homeCourse} onChange={(event) => setDraft((current) => ({ ...current, homeCourse: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <input value={draft.favoriteCourses.join(", ")} onChange={(event) => setDraft((current) => ({ ...current, favoriteCourses: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <input value={draft.maxDistance} onChange={(event) => setDraft((current) => ({ ...current, maxDistance: Number(event.target.value) }))} type="number" min="1" className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <select value={draft.preferredTimeWindow} onChange={(event) => setDraft((current) => ({ ...current, preferredTimeWindow: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>Morning</option><option>Midday</option><option>Twilight</option><option>Any time</option>
              </select>
              <select value={draft.preferredGroupSize} onChange={(event) => setDraft((current) => ({ ...current, preferredGroupSize: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>1</option><option>2</option><option>3</option><option>4</option><option>2-4</option>
              </select>
              <select value={draft.notificationPreference} onChange={(event) => setDraft((current) => ({ ...current, notificationPreference: event.target.value as NotificationPreference }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>App</option><option>Text</option><option>Email</option><option>All</option>
              </select>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button onClick={() => setEditOpen(false)} className="min-h-12 rounded-full border border-black/10 text-sm font-black">Cancel</button>
              <button onClick={savePreferences} className="min-h-12 rounded-full bg-fairway-900 text-sm font-black text-white">Save</button>
            </div>
          </div>
        </div>
      ) : null}
      {toast ? <div className="fixed bottom-24 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm font-black text-white shadow-premium">{toast}</div> : null}
    </>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-premium">
      <h2 className="mb-4 text-xl font-black tracking-tight">{title}</h2>
      {children}
    </div>
  );
}

function Pref({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-[#fbfdfb] p-4">
      <span className="block text-xs font-black uppercase tracking-wide text-ink/45">{label}</span>
      <span className="text-sm font-black">{value}</span>
    </div>
  );
}

function Reliability({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="mb-2 flex items-center justify-between rounded-2xl bg-[#fbfdfb] p-3 last:mb-0">
      <span className="flex items-center gap-2 text-sm font-bold text-ink/60">
        <span className="text-fairway-600">{icon}</span>{label}
      </span>
      <span className="text-sm font-black">{value}</span>
    </div>
  );
}
