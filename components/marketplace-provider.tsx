"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  alerts as seedAlerts,
  defaultPreferences,
  swaps as seedSwaps,
  teeTimes as seedTeeTimes,
  type NotificationPreference,
  type SavedAlert,
  type SortOption,
  type SwapRequest,
  type SwapStatus,
  type TeeTime,
  type TeeTimeType,
  type UserPreferences
} from "@/lib/data";

export type FeedFiltersState = {
  radius: string;
  date: string;
  timeWindow: string;
  players: string;
  course: string;
  query: string;
  sort: SortOption;
  availability: "Any" | "Open now";
  maxPrice: string;
  listingType: TeeTimeType | "Any";
};

type PostTeeTimeInput = {
  course: string;
  neighborhood: string;
  date: string;
  time: string;
  players: number;
  price: number;
  distance: number;
  type: TeeTimeType;
  note: string;
};

type AlertInput = {
  title: string;
  course: string;
  radius: number;
  day: string;
  timeWindow: string;
  players: string;
  maxPrice: number;
  listingType: TeeTimeType | "Any";
  notificationPreference: NotificationPreference;
  instant: boolean;
};

type MarketplaceContextValue = {
  teeTimes: TeeTime[];
  filteredTeeTimes: TeeTime[];
  swaps: SwapRequest[];
  alerts: SavedAlert[];
  preferences: UserPreferences;
  messagesSent: number;
  reportsMade: number;
  filters: FeedFiltersState;
  courses: string[];
  setFilter: (key: keyof FeedFiltersState, value: string) => void;
  resetFilters: () => void;
  postTeeTime: (input: PostTeeTimeInput) => TeeTime;
  claimTeeTime: (id: string) => void;
  toggleSave: (id: string) => void;
  addSwapRequest: (teeTimeId: string, wants: string) => void;
  setSwapStatus: (id: string, status: SwapStatus) => void;
  addAlert: (input: AlertInput) => void;
  updateAlert: (id: string, input: AlertInput) => void;
  deleteAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  recordMessage: () => void;
  recordReport: () => void;
  updatePreferences: (preferences: UserPreferences) => void;
  getAlertMatchCount: (alert: SavedAlert) => number;
  getAlertMatches: (alert: SavedAlert) => TeeTime[];
  savedListings: TeeTime[];
  claimedListings: TeeTime[];
  postedListings: TeeTime[];
};

const defaultFilters: FeedFiltersState = {
  radius: "Any radius",
  date: "Any date",
  timeWindow: "Any time",
  players: "Any",
  course: "Any course",
  query: "",
  sort: "Best match",
  availability: "Any",
  maxPrice: "Any price",
  listingType: "Any"
};

const storageKey = "teetime-radar-marketplace-v1";
const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [teeTimes, setTeeTimes] = useState<TeeTime[]>(seedTeeTimes);
  const [swaps, setSwaps] = useState<SwapRequest[]>(seedSwaps);
  const [alerts, setAlerts] = useState<SavedAlert[]>(seedAlerts);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [messagesSent, setMessagesSent] = useState(0);
  const [reportsMade, setReportsMade] = useState(0);
  const [filters, setFilters] = useState<FeedFiltersState>(defaultFilters);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as {
          teeTimes?: TeeTime[];
          swaps?: SwapRequest[];
          alerts?: SavedAlert[];
          preferences?: UserPreferences;
          messagesSent?: number;
          reportsMade?: number;
        };
        if (Array.isArray(parsed.teeTimes)) setTeeTimes(parsed.teeTimes.map(normalizeTeeTime));
        if (Array.isArray(parsed.swaps)) setSwaps(parsed.swaps.map(normalizeSwap));
        if (Array.isArray(parsed.alerts)) setAlerts(parsed.alerts.map(normalizeAlert));
        if (parsed.preferences) setPreferences({ ...defaultPreferences, ...parsed.preferences });
        if (typeof parsed.messagesSent === "number") setMessagesSent(parsed.messagesSent);
        if (typeof parsed.reportsMade === "number") setReportsMade(parsed.reportsMade);
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(storageKey, JSON.stringify({ teeTimes, swaps, alerts, preferences, messagesSent, reportsMade }));
  }, [alerts, hydrated, messagesSent, preferences, reportsMade, swaps, teeTimes]);

  const courses = useMemo(
    () => Array.from(new Set(["Any course", ...teeTimes.map((teeTime) => teeTime.course)])),
    [teeTimes]
  );

  const setFilter = useCallback((key: keyof FeedFiltersState, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const matchesFilters = useCallback((teeTime: TeeTime, activeFilters: FeedFiltersState) => {
    const radius = parseRadius(activeFilters.radius);
    if (radius !== null && teeTime.distance > radius) return false;
    if (!matchesDate(teeTime.date, activeFilters.date)) return false;
    if (!matchesTimeWindow(teeTime.time, activeFilters.timeWindow)) return false;
    if (activeFilters.players === "2-4" && (teeTime.players < 2 || teeTime.players > 4)) return false;
    if (activeFilters.players !== "Any" && activeFilters.players !== "2-4" && teeTime.players !== Number(activeFilters.players)) return false;
    if (activeFilters.course !== "Any course" && teeTime.course !== activeFilters.course) return false;
    if (activeFilters.availability === "Open now" && teeTime.status !== "Available") return false;
    const maxPrice = parsePrice(activeFilters.maxPrice);
    if (maxPrice !== null && teeTime.price > maxPrice) return false;
    if (activeFilters.listingType !== "Any" && teeTime.type !== activeFilters.listingType) return false;
    if (activeFilters.query.trim()) {
      const query = activeFilters.query.toLowerCase();
      const haystack = `${teeTime.course} ${teeTime.neighborhood} ${teeTime.host}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  }, []);

  const filteredTeeTimes = useMemo(
    () => sortTeeTimes(teeTimes.filter((teeTime) => matchesFilters(teeTime, filters)), filters.sort),
    [filters, matchesFilters, teeTimes]
  );

  const postTeeTime = useCallback((input: PostTeeTimeInput) => {
    const newTeeTime: TeeTime = {
      id: createId("tt"),
      course: input.course.trim() || "Custom Course",
      neighborhood: input.neighborhood.trim() || "Atlanta area",
      date: formatDateLabel(input.date),
      time: formatTimeLabel(input.time),
      players: input.players,
      distance: input.distance,
      price: input.price,
      type: input.type,
      status: "Available",
      pace: "New post",
      host: "You",
      postedByUser: true,
      saved: false,
      postedAgo: "posted just now",
      lastChecked: "last checked just now",
      watchers: 1,
      urgencyTags: ["New drop", "Verified golfer", input.type === "Swap Request" ? "Swap friendly" : "Fresh inventory"],
      poster: {
        name: "You",
        rating: 4.9,
        homeCourse: input.course.trim() || "Atlanta",
        responseTime: "Replies instantly",
        badges: ["Verified phone", "Reliable poster", "Course policy friendly"]
      },
      note: input.note.trim() || "Fresh listing from a nearby golfer."
    };
    setTeeTimes((current) => [newTeeTime, ...current]);
    return newTeeTime;
  }, []);

  const claimTeeTime = useCallback((id: string) => {
    setTeeTimes((current) =>
      current.map((teeTime) => (teeTime.id === id ? { ...teeTime, status: "Claim pending" } : teeTime))
    );
  }, []);

  const toggleSave = useCallback((id: string) => {
    setTeeTimes((current) =>
      current.map((teeTime) => (teeTime.id === id ? { ...teeTime, saved: !teeTime.saved } : teeTime))
    );
  }, []);

  const addSwapRequest = useCallback(
    (teeTimeId: string, wants: string) => {
      const teeTime = teeTimes.find((time) => time.id === teeTimeId);
      if (!teeTime) return;
      const newSwap: SwapRequest = {
        id: createId("sw"),
        sourceTeeTimeId: teeTime.id,
        from: teeTime.course,
        fromTime: `${teeTime.date} ${teeTime.time}`,
        wants: wants.trim(),
        players: teeTime.players,
        status: "Open"
      };
      setSwaps((current) => [newSwap, ...current]);
      if (teeTime.type !== "Swap Request") {
        setTeeTimes((current) =>
          current.map((time) => (time.id === teeTime.id ? { ...time, type: "Swap Request" } : time))
        );
      }
    },
    [teeTimes]
  );

  const setSwapStatus = useCallback((id: string, status: SwapStatus) => {
    setSwaps((current) => current.map((swap) => (swap.id === id ? { ...swap, status } : swap)));
  }, []);

  const addAlert = useCallback((input: AlertInput) => {
    const newAlert: SavedAlert = {
      id: createId("al"),
      title: input.title.trim() || `${input.course} ${input.timeWindow}`.trim(),
      course: input.course,
      radius: input.radius,
      day: input.day,
      timeWindow: input.timeWindow,
      players: input.players,
      maxPrice: input.maxPrice,
      listingType: input.listingType,
      notificationPreference: input.notificationPreference,
      instant: input.instant,
      active: true
    };
    setAlerts((current) => [newAlert, ...current]);
  }, []);

  const updateAlert = useCallback((id: string, input: AlertInput) => {
    setAlerts((current) =>
      current.map((alert) =>
        alert.id === id
          ? {
              ...alert,
              title: input.title.trim() || `${input.course} ${input.timeWindow}`.trim(),
              course: input.course,
              radius: input.radius,
              day: input.day,
              timeWindow: input.timeWindow,
              players: input.players,
              maxPrice: input.maxPrice,
              listingType: input.listingType,
              notificationPreference: input.notificationPreference,
              instant: input.instant
            }
          : alert
      )
    );
  }, []);

  const deleteAlert = useCallback((id: string) => {
    setAlerts((current) => current.filter((alert) => alert.id !== id));
  }, []);

  const toggleAlert = useCallback((id: string) => {
    setAlerts((current) =>
      current.map((alert) => (alert.id === id ? { ...alert, active: !alert.active } : alert))
    );
  }, []);

  const getAlertMatchCount = useCallback(
    (alert: SavedAlert) => {
      const alertFilters: FeedFiltersState = {
        radius: `${alert.radius} miles`,
        date: alert.day,
        timeWindow: alert.timeWindow,
        players: alert.players,
        course: alert.course,
        query: "",
        sort: "Best match",
        availability: "Any",
        maxPrice: "Any price",
        listingType: "Any"
      };
      return teeTimes.filter((teeTime) => matchesAlert(teeTime, alert, alertFilters, matchesFilters)).length;
    },
    [matchesFilters, teeTimes]
  );

  const getAlertMatches = useCallback(
    (alert: SavedAlert) => {
      const alertFilters: FeedFiltersState = {
        radius: `${alert.radius} miles`,
        date: alert.day,
        timeWindow: alert.timeWindow,
        players: alert.players,
        course: alert.course,
        query: "",
        sort: "Best match",
        availability: "Any",
        maxPrice: "Any price",
        listingType: "Any"
      };
      return teeTimes.filter((teeTime) => matchesAlert(teeTime, alert, alertFilters, matchesFilters));
    },
    [matchesFilters, teeTimes]
  );

  const recordMessage = useCallback(() => setMessagesSent((count) => count + 1), []);
  const recordReport = useCallback(() => setReportsMade((count) => count + 1), []);
  const updatePreferences = useCallback((nextPreferences: UserPreferences) => setPreferences(nextPreferences), []);

  const savedListings = useMemo(() => teeTimes.filter((teeTime) => teeTime.saved), [teeTimes]);
  const claimedListings = useMemo(() => teeTimes.filter((teeTime) => teeTime.status !== "Available"), [teeTimes]);
  const postedListings = useMemo(() => teeTimes.filter((teeTime) => teeTime.postedByUser), [teeTimes]);

  const value = useMemo(
    () => ({
      teeTimes,
      filteredTeeTimes,
      swaps,
      alerts,
      preferences,
      messagesSent,
      reportsMade,
      filters,
      courses,
      setFilter,
      resetFilters,
      postTeeTime,
      claimTeeTime,
      toggleSave,
      addSwapRequest,
      setSwapStatus,
      addAlert,
      updateAlert,
      deleteAlert,
      toggleAlert,
      recordMessage,
      recordReport,
      updatePreferences,
      getAlertMatchCount,
      getAlertMatches,
      savedListings,
      claimedListings,
      postedListings
    }),
    [
      addAlert,
      addSwapRequest,
      alerts,
      claimTeeTime,
      claimedListings,
      courses,
      filteredTeeTimes,
      filters,
      getAlertMatchCount,
      getAlertMatches,
      postTeeTime,
      postedListings,
      resetFilters,
      messagesSent,
      preferences,
      recordMessage,
      recordReport,
      reportsMade,
      savedListings,
      setFilter,
      setSwapStatus,
      swaps,
      teeTimes,
      toggleAlert,
      toggleSave,
      updateAlert,
      updatePreferences,
      deleteAlert
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return context;
}

function parseRadius(radius: string) {
  if (radius === "Any radius") return null;
  const parsed = Number(radius.replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function parsePrice(price: string) {
  if (price === "Any price") return null;
  const parsed = Number(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function matchesDate(date: string, filter: string) {
  if (filter === "Any date") return true;
  if (filter === "This weekend") return date === "This weekend" || date.includes("Sat") || date.includes("Sun");
  return date === filter;
}

function matchesTimeWindow(time: string, filter: string) {
  if (filter === "Any time") return true;
  const hour = parseHour(time);
  if (filter === "Morning") return hour >= 5 && hour < 11;
  if (filter === "Midday") return hour >= 11 && hour < 15;
  if (filter === "Twilight") return hour >= 15;
  return true;
}

function parseHour(time: string) {
  const match = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (!match) return 12;
  const hour = Number(match[1]);
  const period = match[3].toUpperCase();
  if (period === "AM") return hour === 12 ? 0 : hour;
  return hour === 12 ? 12 : hour + 12;
}

function formatTimeLabel(time: string) {
  if (!time) return "7:30 AM";
  const [hourValue, minuteValue] = time.split(":");
  const hourNumber = Number(hourValue);
  const minute = minuteValue || "00";
  const period = hourNumber >= 12 ? "PM" : "AM";
  const displayHour = hourNumber % 12 || 12;
  return `${displayHour}:${minute} ${period}`;
}

function formatDateLabel(date: string) {
  if (!date) return "Today";
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const parsed = new Date(`${date}T12:00:00`);
  if (sameDay(parsed, today)) return "Today";
  if (sameDay(parsed, tomorrow)) return "Tomorrow";
  return parsed.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function sortTeeTimes(listings: TeeTime[], sort: SortOption) {
  return [...listings].sort((a, b) => {
    if (sort === "Closest") return a.distance - b.distance;
    if (sort === "Cheapest") return a.price - b.price;
    if (sort === "Most watched") return b.watchers - a.watchers;
    if (sort === "Soonest") return timeScore(a) - timeScore(b);
    return bestMatchScore(b) - bestMatchScore(a);
  });
}

function bestMatchScore(teeTime: TeeTime) {
  return teeTime.watchers * 3 - teeTime.distance * 1.5 - teeTime.price * 0.1 + teeTime.urgencyTags.length * 8;
}

function timeScore(teeTime: TeeTime) {
  const dateScore = teeTime.date === "Today" ? 0 : teeTime.date === "Tomorrow" ? 24 : 48;
  return dateScore + parseHour(teeTime.time);
}

function normalizeTeeTime(teeTime: TeeTime) {
  return {
    ...teeTime,
    status: teeTime.status ?? "Available",
    postedAgo: teeTime.postedAgo ?? "posted 12 min ago",
    lastChecked: teeTime.lastChecked ?? "last checked 30 sec ago",
    watchers: teeTime.watchers ?? 5,
    urgencyTags: teeTime.urgencyTags ?? [teeTime.pace ?? "Live listing"],
    poster:
      teeTime.poster ??
      ({
        name: teeTime.host ?? "Verified golfer",
        rating: 4.8,
        homeCourse: teeTime.course,
        responseTime: "Replies in 8 min",
        badges: ["Verified phone", "Reliable poster", "Course policy friendly"]
      } satisfies TeeTime["poster"])
  };
}

function normalizeAlert(alert: SavedAlert) {
  return {
    ...alert,
    maxPrice: alert.maxPrice ?? 999,
    listingType: alert.listingType ?? "Any",
    notificationPreference: alert.notificationPreference ?? "App",
    instant: alert.instant ?? true,
    active: alert.active ?? true
  };
}

function normalizeSwap(swap: SwapRequest) {
  return {
    ...swap,
    id: swap.id ?? createId("sw"),
    from: swap.from ?? "Unknown course",
    fromTime: swap.fromTime ?? "Flexible",
    wants: swap.wants ?? "Open to similar tee times",
    players: swap.players ?? 2,
    status: swap.status ?? "Open"
  };
}

function matchesAlert(
  teeTime: TeeTime,
  alert: SavedAlert,
  alertFilters: FeedFiltersState,
  matchesFilters: (teeTime: TeeTime, activeFilters: FeedFiltersState) => boolean
) {
  if (teeTime.status === "Claimed") return false;
  if (!matchesFilters(teeTime, alertFilters)) return false;
  if (teeTime.price > alert.maxPrice) return false;
  if (alert.listingType !== "Any" && teeTime.type !== alert.listingType) return false;
  return true;
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
