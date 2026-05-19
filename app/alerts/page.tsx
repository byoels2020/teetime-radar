"use client";

import { BellRing, Bolt, Edit3, Plus, Radar, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useMarketplace } from "@/components/marketplace-provider";
import { TeeTimeCard } from "@/components/tee-time-card";
import type { NotificationPreference, SavedAlert, TeeTime, TeeTimeType } from "@/lib/data";

type AlertFormState = {
  title: string;
  course: string;
  radius: string;
  day: string;
  timeWindow: string;
  players: string;
  maxPrice: string;
  listingType: TeeTimeType | "Any";
  notificationPreference: NotificationPreference;
  instant: boolean;
};

const defaultForm: AlertFormState = {
  title: "",
  course: "Any course",
  radius: "15",
  day: "Any date",
  timeWindow: "Any time",
  players: "Any",
  maxPrice: "100",
  listingType: "Any",
  notificationPreference: "App",
  instant: true
};

export default function AlertsPage() {
  const {
    alerts,
    courses,
    addAlert,
    updateAlert,
    deleteAlert,
    toggleAlert,
    getAlertMatchCount,
    getAlertMatches,
    savedListings,
    preferences
  } = useMarketplace();
  const preferenceDefaults: AlertFormState = useMemo(
    () => ({
      ...defaultForm,
      course: preferences.homeCourse || "Any course",
      radius: String(preferences.maxDistance),
      timeWindow: preferences.preferredTimeWindow,
      players: preferences.preferredGroupSize,
      notificationPreference: preferences.notificationPreference
    }),
    [
      preferences.homeCourse,
      preferences.maxDistance,
      preferences.notificationPreference,
      preferences.preferredGroupSize,
      preferences.preferredTimeWindow
    ]
  );
  const [form, setForm] = useState<AlertFormState>(preferenceDefaults);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [selectedListing, setSelectedListing] = useState<TeeTime | null>(null);

  useEffect(() => {
    if (!editingId) setForm(preferenceDefaults);
  }, [editingId, preferenceDefaults]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const submitAlert = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.radius || !form.maxPrice) return;
    const payload = {
      title: form.title,
      course: form.course,
      radius: Number(form.radius),
      day: form.day,
      timeWindow: form.timeWindow,
      players: form.players,
      maxPrice: Number(form.maxPrice),
      listingType: form.listingType,
      notificationPreference: form.notificationPreference,
      instant: form.instant
    };
    if (editingId) {
      updateAlert(editingId, payload);
      setEditingId(null);
      showToast("Alert updated.");
    } else {
      addAlert(payload);
      showToast("Alert created — we’ll watch for tee times that fit.");
    }
    setForm(preferenceDefaults);
  };

  const editAlert = (alert: SavedAlert) => {
    setEditingId(alert.id);
    setForm({
      title: alert.title,
      course: alert.course,
      radius: String(alert.radius),
      day: alert.day,
      timeWindow: alert.timeWindow,
      players: alert.players,
      maxPrice: String(alert.maxPrice),
      listingType: alert.listingType,
      notificationPreference: alert.notificationPreference,
      instant: alert.instant
    });
    document.getElementById("new-alert")?.scrollIntoView({ behavior: "smooth" });
  };

  const removeAlert = (id: string) => {
    deleteAlert(id);
    showToast("Alert deleted.");
  };

  const pauseResume = (alert: SavedAlert) => {
    toggleAlert(alert.id);
    showToast(alert.active ? "Alert paused." : "Alert resumed.");
  };

  return (
    <>
      <PageHeader
        eyebrow="My Alerts"
        title="Nothing good right now? Let Radar watch."
        description="Create an alert for your ideal slot. If a tee time fits, we will show it here."
        action={
          <a href="#new-alert" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-fairway-900 px-6 text-sm font-black text-white shadow-premium">
            <Plus size={17} />
            Create Smart Alert
          </a>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section className="grid gap-3">
          <form id="new-alert" onSubmit={submitAlert} className="rounded-[2rem] border border-black/10 bg-white p-4 shadow-premium">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-fairway-600">
                  {editingId ? "Edit alert" : "Create smart alert"}
                </p>
                <h2 className="text-xl font-black tracking-tight">Tell us what you want</h2>
              </div>
              <label className="flex items-center gap-2 rounded-full bg-fairway-50 px-3 py-2 text-xs font-black text-fairway-600">
                <input
                  checked={form.instant}
                  onChange={(event) => setForm((current) => ({ ...current, instant: event.target.checked }))}
                  type="checkbox"
                />
                Instant
              </label>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Alert name" className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <select value={form.course} onChange={(event) => setForm((current) => ({ ...current, course: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                {courses.map((courseName) => <option key={courseName}>{courseName}</option>)}
              </select>
              <input value={form.radius} onChange={(event) => setForm((current) => ({ ...current, radius: event.target.value }))} type="number" min="1" placeholder="Radius" className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <select value={form.day} onChange={(event) => setForm((current) => ({ ...current, day: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>Any date</option><option>Today</option><option>Tomorrow</option><option>This weekend</option>
              </select>
              <select value={form.timeWindow} onChange={(event) => setForm((current) => ({ ...current, timeWindow: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>Any time</option><option>Morning</option><option>Midday</option><option>Twilight</option>
              </select>
              <select value={form.players} onChange={(event) => setForm((current) => ({ ...current, players: event.target.value }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>Any</option><option>1</option><option>2</option><option>3</option><option>4</option><option>2-4</option>
              </select>
              <input value={form.maxPrice} onChange={(event) => setForm((current) => ({ ...current, maxPrice: event.target.value }))} type="number" min="0" placeholder="Max price" className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none" />
              <select value={form.listingType} onChange={(event) => setForm((current) => ({ ...current, listingType: event.target.value as TeeTimeType | "Any" }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>Any</option><option>Open</option><option>Posted by Golfer</option><option>Swap Request</option>
              </select>
              <select value={form.notificationPreference} onChange={(event) => setForm((current) => ({ ...current, notificationPreference: event.target.value as NotificationPreference }))} className="min-h-12 rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none">
                <option>App</option><option>Text</option><option>Email</option><option>All</option>
              </select>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button className="min-h-12 rounded-full bg-fairway-900 px-5 text-sm font-black text-white">
                {editingId ? "Save Changes" : "Create Smart Alert"}
              </button>
              {editingId ? (
                <button type="button" onClick={() => { setEditingId(null); setForm(preferenceDefaults); }} className="min-h-12 rounded-full border border-black/10 px-5 text-sm font-black">
                  Cancel Edit
                </button>
              ) : null}
            </div>
          </form>

          {alerts.map((alert) => {
            const matches = getAlertMatches(alert);
            return (
              <article key={alert.id} className="rounded-[2rem] border border-black/10 bg-white p-4 shadow-premium">
                <div className="flex items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fairway-50 text-fairway-600">
                    <BellRing size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-black">{alert.title}</h2>
                    <p className="mt-1 text-sm font-semibold text-ink/55">
                      {alert.course} · {alert.radius} mi · {alert.timeWindow} · under ${alert.maxPrice}
                    </p>
                    <p className={`mt-2 text-xs font-black uppercase tracking-wide ${matches.length ? "text-fairway-600" : "text-ink/35"}`}>
                      {matches.length ? `Good news — we found ${matches.length}` : "We’ll keep watching."}
                    </p>
                  </div>
                  <button onClick={() => pauseResume(alert)} className={`min-h-10 rounded-full px-4 text-xs font-black ${alert.active ? "bg-fairway-900 text-white" : "bg-ink/10 text-ink/45"}`}>
                    {alert.active ? "Pause" : "Resume"}
                  </button>
                </div>
                <div className="mt-4 grid gap-2">
                  {matches.slice(0, 3).map((listing) => (
                    <button key={listing.id} onClick={() => setSelectedListing(listing)} className="rounded-2xl bg-[#fbfdfb] p-3 text-left transition hover:bg-fairway-50">
                      <p className="text-sm font-black">{listing.course}</p>
                      <p className="mt-1 text-xs font-bold text-ink/50">
                        {listing.date} · {listing.time} · ${listing.price} · {listing.distance} mi
                      </p>
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => editAlert(alert)} className="inline-flex min-h-10 items-center gap-1 rounded-full bg-fairway-50 px-4 text-xs font-black text-fairway-600">
                    <Edit3 size={14} /> Edit
                  </button>
                  <button onClick={() => removeAlert(alert.id)} className="inline-flex min-h-10 items-center gap-1 rounded-full bg-ink/5 px-4 text-xs font-black text-ink/55">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </section>
        <aside className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-premium">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-fairway-900 text-white"><Radar size={22} /></span>
          <h2 className="mt-4 text-2xl font-black tracking-tight">What alerts feel like</h2>
          <p className="mt-2 text-sm font-semibold leading-6 text-ink/60">Simple nudges when a tee time fits what you asked for.</p>
          <div className="mt-4 space-y-3">
            {["Bobby Jones 7:36 AM just dropped inside 5 miles.", "Price dropped at Candler Park: twilight for $34.", "East Lake weekend prime has 22 golfers watching."].map((copy) => (
              <p key={copy} className="flex gap-2 rounded-2xl bg-[#fbfdfb] p-3 text-sm font-bold leading-6 text-ink/65">
                <Bolt className="mt-0.5 shrink-0 text-fairway-600" size={16} />{copy}
              </p>
            ))}
          </div>
          <p className="mt-4 rounded-2xl bg-fairway-50 p-3 text-sm font-black text-fairway-600">
            {savedListings.length} saved listing{savedListings.length === 1 ? "" : "s"} in your watchlist.
          </p>
        </aside>
      </div>

      {toast ? <Toast message={toast} /> : null}
      {selectedListing ? (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-ink/45 p-3 backdrop-blur-sm sm:place-items-center">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto">
            <TeeTimeCard teeTime={selectedListing} initialDetailsOpen onDetailsClose={() => setSelectedListing(null)} />
            <button onClick={() => setSelectedListing(null)} className="mt-2 min-h-11 w-full rounded-full bg-white text-sm font-black">
              Close
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-24 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm font-black text-white shadow-premium">
      {message}
    </div>
  );
}
