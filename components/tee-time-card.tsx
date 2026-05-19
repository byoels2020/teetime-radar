"use client";

import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Clock3,
  DollarSign,
  Eye,
  Flag,
  MapPin,
  MessageCircle,
  Repeat2,
  Send,
  Share2,
  ShieldCheck,
  Star,
  Users
} from "lucide-react";
import { useState } from "react";
import type { TeeTime } from "@/lib/data";
import { useMarketplace } from "@/components/marketplace-provider";

export function TeeTimeCard({
  teeTime,
  initialDetailsOpen = false,
  onDetailsClose
}: {
  teeTime: TeeTime;
  initialDetailsOpen?: boolean;
  onDetailsClose?: () => void;
}) {
  const { claimTeeTime, toggleSave, addSwapRequest, postedListings, recordMessage, recordReport } = useMarketplace();
  const [detailsOpen, setDetailsOpen] = useState(initialDetailsOpen);
  const [claimOpen, setClaimOpen] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [swapText, setSwapText] = useState("");
  const [selectedOffer, setSelectedOffer] = useState("");
  const [chatText, setChatText] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [shareSuccess, setShareSuccess] = useState(false);
  const isClaimed = teeTime.status !== "Available";
  const primaryTag = teeTime.urgencyTags[0] ?? teeTime.pace;
  const friendlyLine = getFriendlyLine(teeTime);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const save = () => {
    toggleSave(teeTime.id);
    showToast(teeTime.saved ? "Unsaved." : "Saved — we'll keep this on your radar.");
  };

  const claim = () => {
    claimTeeTime(teeTime.id);
    setClaimOpen(false);
    setDetailsOpen(false);
    onDetailsClose?.();
    showToast("Nice — request sent.");
  };

  const sendMessage = () => {
    if (!chatText.trim()) return;
    recordMessage();
    setChatText("");
    setChatOpen(false);
    showToast("Message sent.");
  };

  const submitSwap = () => {
    const offer = [selectedOffer ? `Offering: ${selectedOffer}` : "", swapText.trim()].filter(Boolean).join(" · ");
    if (!offer) return;
    addSwapRequest(teeTime.id, offer);
    setSwapText("");
    setSelectedOffer("");
    setSwapOpen(false);
    showToast("Swap request sent.");
  };

  const submitReport = () => {
    if (!reportReason.trim()) return;
    recordReport();
    setReportReason("");
    setReportOpen(false);
    showToast("Report submitted.");
  };

  const shareListing = async () => {
    const text = `${teeTime.course} ${teeTime.date} ${teeTime.time} on TeeTime Radar`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "TeeTime Radar listing", text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      showToast("Link copied.");
    } catch {
      showToast("Share canceled.");
    }
    setShareSuccess(true);
    window.setTimeout(() => setShareSuccess(false), 1800);
  };

  return (
    <article className="relative overflow-hidden rounded-[1.75rem] border border-black/10 bg-white shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-premium">
      <button onClick={() => setDetailsOpen(true)} className="block w-full p-4 text-left sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-fairway-50 px-3 py-1 text-xs font-black text-fairway-600">
                {isClaimed ? teeTime.status : primaryTag}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-ink/45 ring-1 ring-black/10">
                {teeTime.postedAgo}
              </span>
            </div>
            <h2 className="truncate text-xl font-black tracking-tight sm:text-2xl">{teeTime.course}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink/55">
              <MapPin size={15} />
              {teeTime.neighborhood} · {teeTime.distance} mi away
            </p>
          </div>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-fairway-900 text-white">
            <ArrowRight size={18} />
          </span>
        </div>

        <div className="mt-5 grid grid-cols-4 overflow-hidden rounded-3xl border border-black/10 bg-[#fbfdfb]">
          <Fact icon={<CalendarDays size={15} />} label="Date" value={teeTime.date} />
          <Fact icon={<Clock3 size={15} />} label="Time" value={teeTime.time} />
          <Fact icon={<Users size={15} />} label="Players" value={`${teeTime.players}`} />
          <Fact icon={<DollarSign size={15} />} label="Price" value={`$${teeTime.price}`} />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-ink/40">
            <Eye size={13} />
            {teeTime.watchers} golfers watching
          </p>
          <p className="text-xs font-black uppercase tracking-wide text-fairway-600">{friendlyLine}</p>
        </div>
      </button>

      <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-t border-black/5 p-3">
        <button
          disabled={isClaimed}
          onClick={() => setClaimOpen(true)}
          className={`min-h-12 rounded-full px-5 text-sm font-black transition active:scale-[0.99] ${
            isClaimed ? "cursor-not-allowed bg-ink/10 text-ink/35" : "bg-fairway-900 text-white hover:bg-fairway-600"
          }`}
        >
          {isClaimed ? teeTime.status : "Claim"}
        </button>
        <button
          onClick={save}
          className="grid h-12 w-12 place-items-center rounded-full border border-black/10 bg-white text-ink/60 transition hover:bg-fairway-50"
          aria-label={teeTime.saved ? "Unsave tee time" : "Save tee time"}
        >
          <Bookmark size={18} fill={teeTime.saved ? "currentColor" : "none"} />
        </button>
        <button
          onClick={() => setSwapOpen(true)}
          className="grid h-12 w-12 place-items-center rounded-full border border-black/10 bg-white text-ink/60 transition hover:bg-fairway-50"
          aria-label="Request swap"
        >
          <Repeat2 size={18} />
        </button>
      </div>

      {toast ? (
        <div className="fixed bottom-24 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-center text-sm font-black text-white shadow-premium">
          {toast}
        </div>
      ) : null}

      {detailsOpen ? (
        <Modal
          title={teeTime.course}
          onClose={() => {
            setDetailsOpen(false);
            onDetailsClose?.();
          }}
        >
          <div className="rounded-[1.5rem] bg-fairway-50 p-4">
            <p className="text-2xl font-black tracking-tight">{teeTime.date} at {teeTime.time}</p>
            <p className="mt-2 text-sm font-bold text-ink/60">
              {teeTime.neighborhood} · {teeTime.distance} mi · {teeTime.players} players · ${teeTime.price}
            </p>
          </div>
          <p className="mt-4 text-sm font-semibold leading-6 text-ink/65">{teeTime.note}</p>
          <div className="mt-4 rounded-3xl border border-black/10 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-fairway-900 text-sm font-black text-white">
                  {teeTime.poster.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="flex items-center gap-1 text-sm font-black">
                    {teeTime.poster.name}
                    <ShieldCheck size={14} className="text-fairway-600" />
                  </p>
                  <p className="text-xs font-bold text-ink/45">{teeTime.poster.responseTime}</p>
                </div>
              </div>
              <p className="inline-flex items-center gap-1 rounded-full bg-flag/20 px-3 py-1 text-xs font-black text-ink/70">
                <Star size={13} fill="currentColor" />
                {teeTime.poster.rating}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {teeTime.poster.badges.slice(0, 3).map((badge) => (
                <span key={badge} className="rounded-full bg-fairway-50 px-3 py-1 text-[11px] font-black text-fairway-600">
                  {badge}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 rounded-3xl bg-[#fbfdfb] p-4">
            <p className="text-sm font-black">What happens next</p>
            <p className="mt-1 text-sm font-semibold leading-6 text-ink/60">
              Send a request, message the poster, and coordinate according to the course booking rules.
            </p>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button
              disabled={isClaimed}
              onClick={() => setClaimOpen(true)}
              className="min-h-12 rounded-full bg-fairway-900 px-5 text-sm font-black text-white disabled:bg-ink/15"
            >
              {isClaimed ? teeTime.status : "Request This Slot"}
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="min-h-12 rounded-full border border-black/10 bg-white px-5 text-sm font-black text-ink"
            >
              Message Poster
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button onClick={save} className="min-h-10 rounded-full bg-fairway-50 text-xs font-black text-fairway-600">
              {teeTime.saved ? "Unsave" : "Save"}
            </button>
            <button onClick={() => setSwapOpen(true)} className="min-h-10 rounded-full bg-fairway-50 text-xs font-black text-fairway-600">
              Swap
            </button>
            <button onClick={shareListing} className="min-h-10 rounded-full bg-fairway-50 text-xs font-black text-fairway-600">
              {shareSuccess ? "Copied" : "Share"}
            </button>
          </div>
          <button onClick={() => setReportOpen(true)} className="mt-2 min-h-10 w-full rounded-full bg-white text-xs font-black text-ink/50 ring-1 ring-black/10">
            Report listing
          </button>
          <p className="mt-4 text-xs font-semibold leading-5 text-ink/45">
            TeeTime Radar helps coordinate tee time exchanges. Please follow course booking and cancellation rules.
          </p>
        </Modal>
      ) : null}

      {claimOpen ? (
        <Modal title="Request this tee time" onClose={() => setClaimOpen(false)}>
          <div className="rounded-3xl bg-fairway-50 p-4">
            <p className="text-xl font-black">{teeTime.course}</p>
            <p className="mt-1 text-sm font-bold text-ink/60">
              {teeTime.date} · {teeTime.time} · {teeTime.players} players · ${teeTime.price}
            </p>
          </div>
          <p className="mt-4 text-sm font-semibold leading-6 text-ink/60">
            We’ll mark this as request sent and keep it on your profile.
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button onClick={() => setClaimOpen(false)} className="min-h-12 rounded-full border border-black/10 text-sm font-black">
              Cancel
            </button>
            <button onClick={claim} className="min-h-12 rounded-full bg-fairway-900 text-sm font-black text-white">
              Confirm Request
            </button>
          </div>
        </Modal>
      ) : null}

      {swapOpen ? (
        <Modal title="Request a swap" onClose={() => setSwapOpen(false)}>
          <p className="text-sm font-semibold leading-6 text-ink/65">
            Offer one of your posted tee times, or describe what you can trade.
          </p>
          <select
            value={selectedOffer}
            onChange={(event) => setSelectedOffer(event.target.value)}
            className="mt-4 min-h-12 w-full rounded-2xl border border-black/10 bg-[#fbfdfb] px-4 text-sm font-bold outline-none"
          >
            <option value="">No posted tee time selected</option>
            {postedListings.map((listing) => (
              <option key={listing.id} value={`${listing.course} ${listing.date} ${listing.time}`}>
                {listing.course} · {listing.date} · {listing.time}
              </option>
            ))}
          </select>
          <textarea
            value={swapText}
            onChange={(event) => setSwapText(event.target.value)}
            rows={4}
            placeholder="Example: I can trade a Saturday morning twosome within 10 miles."
            className="mt-4 w-full resize-none rounded-3xl border border-black/10 bg-[#fbfdfb] p-4 text-sm font-semibold leading-6 outline-none focus:border-fairway-500/50"
          />
          <button
            disabled={!swapText.trim() && !selectedOffer}
            onClick={submitSwap}
            className="mt-4 min-h-12 w-full rounded-full bg-fairway-900 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-ink/15"
          >
            Send Swap Request
          </button>
        </Modal>
      ) : null}

      {chatOpen ? (
        <Modal title={`Message ${teeTime.poster.name}`} onClose={() => setChatOpen(false)}>
          <div className="space-y-3">
            <ChatBubble mine={false} text={`Hi, this is ${teeTime.poster.name}. The ${teeTime.time} slot is still available.`} />
            <ChatBubble mine text="Great. Is the course okay with adding me to the booking?" />
            <ChatBubble mine={false} text="Yes. Just follow the course check-in policy and we can coordinate here." />
          </div>
          <div className="mt-4 flex gap-2 rounded-full border border-black/10 bg-[#fbfdfb] p-1">
            <input
              value={chatText}
              onChange={(event) => setChatText(event.target.value)}
              placeholder="Type a message..."
              className="min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold outline-none"
            />
            <button
              disabled={!chatText.trim()}
              onClick={sendMessage}
              className="grid h-10 w-10 place-items-center rounded-full bg-fairway-900 text-white disabled:bg-ink/15"
            >
              <Send size={16} />
            </button>
          </div>
        </Modal>
      ) : null}

      {reportOpen ? (
        <Modal title="Report listing" onClose={() => setReportOpen(false)}>
          <p className="text-sm font-semibold leading-6 text-ink/65">
            Thanks for helping keep TeeTime Radar trustworthy. This would flag duplicates, wrong prices, or course-rule concerns.
          </p>
          <textarea
            value={reportReason}
            onChange={(event) => setReportReason(event.target.value)}
            rows={3}
            placeholder="What should we review?"
            className="mt-4 w-full resize-none rounded-3xl border border-black/10 bg-[#fbfdfb] p-4 text-sm font-semibold outline-none"
          />
          <button
            disabled={!reportReason.trim()}
            onClick={submitReport}
            className="mt-4 min-h-12 w-full rounded-full bg-fairway-900 px-5 text-sm font-black text-white disabled:bg-ink/15"
          >
            Submit Report
          </button>
        </Modal>
      ) : null}
    </article>
  );
}

function getFriendlyLine(teeTime: TeeTime) {
  if (teeTime.time.includes("7:") || teeTime.time.includes("8:") || teeTime.urgencyTags.includes("Rare morning slot")) {
    return "Prime morning slot";
  }
  if (teeTime.players === 2) return "Perfect for a twosome";
  if (teeTime.price <= 50) return "Best deal";
  if (teeTime.distance > 12) return "Worth the drive";
  if (teeTime.saved) return "Good fit for your alerts";
  return "Usually goes fast";
}

function ChatBubble({ text, mine }: { text: string; mine?: boolean }) {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm font-semibold leading-6 ${mine ? "bg-fairway-900 text-white" : "bg-[#f4f7f4] text-ink/70"}`}>
        {text}
      </p>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/45 p-3 backdrop-blur-sm sm:place-items-center">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[2rem] bg-white p-5 shadow-premium">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-xl font-black tracking-tight text-ink">{title}</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-ink/5 text-sm font-black">
            X
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="border-r border-black/5 p-3 last:border-r-0">
      <div className="mb-1 flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-ink/40">
        {icon}
        {label}
      </div>
      <div className="text-sm font-black leading-tight text-ink">{value}</div>
    </div>
  );
}
