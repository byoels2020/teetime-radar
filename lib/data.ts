import { CalendarClock, Clock3, Flag, MapPin, Users } from "lucide-react";

export type TeeTimeType = "Open" | "Posted by Golfer" | "Swap Request";
export type TeeTimeStatus = "Available" | "Claim pending" | "Claimed";
export type SwapStatus = "Open" | "Pending" | "Matched" | "Declined";
export type NotificationPreference = "Text" | "Email" | "App" | "All";
export type SortOption = "Best match" | "Soonest" | "Closest" | "Cheapest" | "Most watched";

export type PosterProfile = {
  name: string;
  rating: number;
  homeCourse: string;
  responseTime: string;
  badges: string[];
};

export type TeeTime = {
  id: string;
  course: string;
  neighborhood: string;
  date: string;
  time: string;
  players: number;
  distance: number;
  price: number;
  type: TeeTimeType;
  status: TeeTimeStatus;
  pace: string;
  host: string;
  saved?: boolean;
  postedByUser?: boolean;
  postedAgo: string;
  lastChecked: string;
  watchers: number;
  urgencyTags: string[];
  poster: PosterProfile;
  note: string;
};

export type SwapRequest = {
  id: string;
  sourceTeeTimeId?: string;
  from: string;
  fromTime: string;
  wants: string;
  players: number;
  status: SwapStatus;
};

export type SavedAlert = {
  id: string;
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
  active: boolean;
};

export type UserPreferences = {
  homeCourse: string;
  favoriteCourses: string[];
  maxDistance: number;
  preferredTimeWindow: string;
  preferredGroupSize: string;
  notificationPreference: NotificationPreference;
};

export const teeTimes: TeeTime[] = [
  {
    id: "tt-001",
    course: "Bobby Jones Golf Course",
    neighborhood: "Buckhead",
    date: "Today",
    time: "7:36 AM",
    players: 2,
    distance: 4.6,
    price: 68,
    type: "Open",
    status: "Available",
    pace: "Rare morning slot",
    host: "Club inventory",
    saved: true,
    postedAgo: "posted 2 min ago",
    lastChecked: "last checked 24 sec ago",
    watchers: 14,
    urgencyTags: ["Rare morning slot", "Fast moving", "4 golfers watching"],
    poster: {
      name: "Bobby Jones Desk",
      rating: 4.9,
      homeCourse: "Bobby Jones",
      responseTime: "Usually replies in 4 min",
      badges: ["Verified phone", "Course policy friendly", "Reliable poster"]
    },
    note: "Early Buckhead window with cart eligibility. Two spots just released."
  },
  {
    id: "tt-002",
    course: "Chastain Park Golf Course",
    neighborhood: "North Atlanta",
    date: "Today",
    time: "10:12 AM",
    players: 4,
    distance: 7.8,
    price: 54,
    type: "Posted by Golfer",
    status: "Available",
    pace: "Fast moving",
    host: "Maya R.",
    postedAgo: "posted 8 min ago",
    lastChecked: "last checked 31 sec ago",
    watchers: 9,
    urgencyTags: ["Fast moving", "Price dropped", "Verified golfer"],
    poster: {
      name: "Maya R.",
      rating: 4.8,
      homeCourse: "Chastain Park",
      responseTime: "Replies in 6 min",
      badges: ["Verified phone", "Reliable poster", "12 completed exchanges"]
    },
    note: "Friendly foursome lost two players. Walking welcome, easy pace."
  },
  {
    id: "tt-003",
    course: "RiverPines Golf",
    neighborhood: "Johns Creek",
    date: "Tomorrow",
    time: "1:06 PM",
    players: 3,
    distance: 18.4,
    price: 48,
    type: "Swap Request",
    status: "Available",
    pace: "Flexible",
    host: "Jules K.",
    postedAgo: "posted 14 min ago",
    lastChecked: "last checked 42 sec ago",
    watchers: 6,
    urgencyTags: ["Swap friendly", "Flexible", "Course policy friendly"],
    poster: {
      name: "Jules K.",
      rating: 4.7,
      homeCourse: "RiverPines",
      responseTime: "Replies in 10 min",
      badges: ["Verified phone", "Reliable poster", "Course policy friendly"]
    },
    note: "Wants to swap for a morning slot inside the perimeter. Can move quickly."
  },
  {
    id: "tt-004",
    course: "Candler Park Golf Course",
    neighborhood: "East Atlanta",
    date: "Tomorrow",
    time: "4:18 PM",
    players: 2,
    distance: 5.9,
    price: 34,
    type: "Open",
    status: "Available",
    pace: "Price dropped",
    host: "Club inventory",
    postedAgo: "posted 21 min ago",
    lastChecked: "last checked 18 sec ago",
    watchers: 11,
    urgencyTags: ["Price dropped", "Twilight value", "Fast moving"],
    poster: {
      name: "Candler Park Desk",
      rating: 4.6,
      homeCourse: "Candler Park",
      responseTime: "Usually replies in 8 min",
      badges: ["Verified phone", "Course policy friendly"]
    },
    note: "Twilight value near the city. Great fit for a quick nine after work."
  },
  {
    id: "tt-005",
    course: "East Lake Golf Club",
    neighborhood: "East Lake",
    date: "Sat, May 23",
    time: "8:24 AM",
    players: 1,
    distance: 9.7,
    price: 128,
    type: "Posted by Golfer",
    status: "Available",
    pace: "Weekend prime",
    host: "Devon L.",
    postedAgo: "posted 29 min ago",
    lastChecked: "last checked 51 sec ago",
    watchers: 22,
    urgencyTags: ["Weekend prime", "Most watched", "Rare morning slot"],
    poster: {
      name: "Devon L.",
      rating: 5,
      homeCourse: "East Lake",
      responseTime: "Replies in 3 min",
      badges: ["Verified phone", "Reliable poster", "18 completed exchanges"]
    },
    note: "Single spot in a competitive foursome. Premium weekend morning."
  },
  {
    id: "tt-006",
    course: "Heritage Golf Links",
    neighborhood: "Tucker",
    date: "This weekend",
    time: "9:48 AM",
    players: 4,
    distance: 13.1,
    price: 79,
    type: "Open",
    status: "Available",
    pace: "Weekend prime",
    host: "Club inventory",
    postedAgo: "posted 35 min ago",
    lastChecked: "last checked 29 sec ago",
    watchers: 17,
    urgencyTags: ["Weekend prime", "4 golfers watching", "Fast moving"],
    poster: {
      name: "Heritage Desk",
      rating: 4.8,
      homeCourse: "Heritage Golf Links",
      responseTime: "Usually replies in 5 min",
      badges: ["Verified phone", "Course policy friendly"]
    },
    note: "Full foursome opened for Saturday morning. High demand inside 15 miles."
  }
];

export const courses = Array.from(new Set(teeTimes.map((time) => time.course)));

export const swaps: SwapRequest[] = [
  {
    id: "sw-001",
    from: "Chastain Park Golf Course",
    fromTime: "Sat 9:12 AM",
    wants: "Bobby Jones or Candler before 8:30 AM",
    players: 2,
    status: "Open"
  },
  {
    id: "sw-002",
    from: "RiverPines Golf",
    fromTime: "Tomorrow 1:06 PM",
    wants: "Morning slot inside 15 miles",
    players: 3,
    status: "Pending"
  },
  {
    id: "sw-003",
    from: "East Lake Golf Club",
    fromTime: "Sun 11:24 AM",
    wants: "Twilight foursome Friday",
    players: 4,
    status: "Matched"
  }
];

export const alerts: SavedAlert[] = [
  {
    id: "al-001",
    title: "Saturday morning under $80",
    course: "Any course",
    radius: 12,
    day: "This weekend",
    timeWindow: "Morning",
    players: "2",
    maxPrice: 80,
    listingType: "Any",
    notificationPreference: "All",
    instant: true,
    active: true
  },
  {
    id: "al-002",
    title: "Lakeview cancellations",
    course: "Bobby Jones Golf Course",
    radius: 15,
    day: "Any date",
    timeWindow: "Morning",
    players: "Any",
    maxPrice: 120,
    listingType: "Any",
    notificationPreference: "App",
    instant: true,
    active: true
  },
  {
    id: "al-003",
    title: "Twilight deals",
    course: "Any course",
    radius: 25,
    day: "Any date",
    timeWindow: "Twilight",
    players: "Any",
    maxPrice: 45,
    listingType: "Open",
    notificationPreference: "Email",
    instant: false,
    active: false
  }
];

export const defaultPreferences: UserPreferences = {
  homeCourse: "Bobby Jones Golf Course",
  favoriteCourses: ["Bobby Jones", "Chastain Park", "Candler Park", "RiverPines"],
  maxDistance: 15,
  preferredTimeWindow: "Morning",
  preferredGroupSize: "2",
  notificationPreference: "App"
};

export const quickFacts = [
  { label: "Home radius", value: "15 mi", icon: MapPin },
  { label: "Preferred time", value: "7-10 AM", icon: Clock3 },
  { label: "Default group", value: "2 players", icon: Users },
  { label: "Next round", value: "May 22", icon: CalendarClock },
  { label: "Favorite course", value: "Bobby Jones", icon: Flag }
];
