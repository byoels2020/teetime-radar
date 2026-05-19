"use client";

import { ArrowRightLeft, CheckCircle2, Clock3, MessageCircle, Users, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { TeeTimeCard } from "@/components/tee-time-card";
import { useMarketplace } from "@/components/marketplace-provider";
import type { SwapStatus } from "@/lib/data";

export default function SwapsPage() {
  const { swaps, teeTimes, setSwapStatus } = useMarketplace();
  const [statusFilter, setStatusFilter] = useState<"All" | SwapStatus>("All");
  const [toast, setToast] = useState("");
  const swapListings = teeTimes.filter((time) => time.type === "Swap Request");
  const visibleSwaps = useMemo(
    () => swaps.filter((swap) => statusFilter === "All" || swap.status === statusFilter),
    [statusFilter, swaps]
  );

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  return (
    <>
      <PageHeader
        eyebrow="Swap Board"
        title="Swap a tee time you have for one you want."
        description="Post what you can offer, then look for golfers who want to trade times."
      />
      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <SwapMetric label="Open requests" value={`${swaps.filter((swap) => swap.status === "Open").length}`} />
        <SwapMetric label="Pending trades" value={`${swaps.filter((swap) => swap.status === "Pending").length}`} />
        <SwapMetric label="Matched swaps" value={`${swaps.filter((swap) => swap.status === "Matched").length}`} />
      </section>
      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <section className="grid gap-3">
          <div className="rounded-[2rem] border border-black/10 bg-white p-3 shadow-sm">
            <p className="px-2 pb-2 text-xs font-black uppercase tracking-[0.18em] text-ink/40">Status</p>
            <div className="grid grid-cols-4 gap-2">
              {(["All", "Open", "Pending", "Matched", "Declined"] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-10 rounded-full text-xs font-black ${
                    statusFilter === status ? "bg-fairway-900 text-white" : "bg-fairway-50 text-fairway-600"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          {visibleSwaps.map((swap) => (
            <article key={`${swap.from}-${swap.fromTime}`} className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-premium">
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-fairway-50 text-fairway-600">
                  <ArrowRightLeft size={19} />
                </span>
                <span className={statusClass(swap.status)}>{swap.status}</span>
              </div>
              <h2 className="text-lg font-black">{swap.from}</h2>
              <p className="mt-1 flex items-center gap-2 text-sm font-bold text-ink/55">
                <Clock3 size={15} />
                {swap.fromTime}
              </p>
              <p className="mt-3 rounded-2xl bg-[#fbfdfb] p-3 text-sm font-semibold leading-6 text-ink/65">
                Wants: {swap.wants}
              </p>
              <div className="mt-4 flex items-center justify-between text-sm font-black">
                <span className="flex items-center gap-2 text-ink/60">
                  <Users size={16} />
                  {swap.players} players
                </span>
                <select
                  value={swap.status}
                  onChange={(event) => setSwapStatus(swap.id, event.target.value as SwapStatus)}
                  className="rounded-full bg-fairway-50 px-4 py-2 text-xs font-black text-fairway-600 outline-none"
                >
                  <option>Open</option>
                  <option>Pending</option>
                  <option>Matched</option>
                  <option>Declined</option>
                </select>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    setSwapStatus(swap.id, "Pending");
                    showToast("Match requested.");
                  }}
                  className="min-h-10 rounded-full bg-fairway-50 text-xs font-black text-fairway-600"
                >
                  Request Match
                </button>
                <button
                  onClick={() => {
                    setSwapStatus(swap.id, "Matched");
                    showToast("Swap matched.");
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-fairway-900 text-xs font-black text-white"
                >
                  <CheckCircle2 size={14} />
                  Accept
                </button>
                <button
                  onClick={() => {
                    setSwapStatus(swap.id, "Declined");
                    showToast("Swap declined.");
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-ink/5 text-xs font-black text-ink/55"
                >
                  <XCircle size={14} />
                  Decline
                </button>
              </div>
              <button
                onClick={() => showToast("Message sent.")}
                className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-white text-xs font-black text-ink/60"
              >
                <MessageCircle size={14} />
                Message golfer
              </button>
            </article>
          ))}
          {visibleSwaps.length === 0 ? (
            <div className="rounded-[2rem] border border-black/10 bg-white p-5 text-sm font-bold text-ink/55 shadow-sm">
              No swap requests in this status yet.
            </div>
          ) : null}
        </section>
        <section className="grid gap-4">
          <div className="rounded-[2rem] border border-fairway-500/20 bg-fairway-50 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-fairway-600" size={22} />
              <p className="text-sm font-bold text-ink/70">
                Smart matching is mocked for the MVP, but every swap request here is connected to live client state.
              </p>
            </div>
          </div>
          {swapListings.map((teeTime) => (
            <TeeTimeCard key={teeTime.id} teeTime={teeTime} />
          ))}
        </section>
      </div>
      {toast ? (
        <div className="fixed bottom-24 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm font-black text-white shadow-premium">
          {toast}
        </div>
      ) : null}
    </>
  );
}

function SwapMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-premium">
      <p className="text-3xl font-black">{value}</p>
      <p className="mt-1 text-sm font-bold text-ink/50">{label}</p>
    </div>
  );
}

function statusClass(status: SwapStatus) {
  const base = "rounded-full px-3 py-1 text-xs font-black";
  if (status === "Open") return `${base} bg-fairway-50 text-fairway-600`;
  if (status === "Pending") return `${base} bg-flag/20 text-ink/70`;
  if (status === "Matched") return `${base} bg-ink text-white`;
  return `${base} bg-ink/10 text-ink/45`;
}
