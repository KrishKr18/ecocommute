import { format, isValid, parse, parseISO } from "date-fns";
import { computed, map } from "nanostores";
import { persistentJSON } from "@nanostores/persistent";
import { genderToAvatarPreset, type AvatarPreset, type Gender } from "@/lib/avatar";

export type BuddyMode = "metro" | "carpool" | "auto";
export type BuddyRole = "offering" | "looking";

export interface BuddyPost {
  id: string;
  mode: BuddyMode;
  role: BuddyRole;
  author: string;
  gender?: Gender;
  avatarSeed?: string;
  avatarPreset?: AvatarPreset;
  pickup?: string;
  destination?: string;
  route?: string;
  departureDate?: string;
  departureTime: string;
  scheduleFrom?: string;
  scheduleTo?: string;
  days?: string;
  seats?: number;
  contact: string;
  note?: string;
  createdAt: string;
  isOwn?: boolean;
}

export interface CreateBuddyPostInput {
  mode: BuddyMode;
  role: BuddyRole;
  author: string;
  gender: Gender;
  pickup: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  scheduleFrom?: string;
  scheduleTo?: string;
  seats?: number;
  contact: string;
  note?: string;
}

export interface BoardFilters {
  mode: "all" | BuddyMode;
  role: "all" | BuddyRole;
  query: string;
}

export function formatPostRoute(post: BuddyPost): string {
  if (post.pickup && post.destination) {
    return `${post.pickup} → ${post.destination}`;
  }
  return post.route ?? "";
}

export function formatPostDeparture(post: BuddyPost): string {
  let timeLabel = post.departureTime;
  if (/^\d{2}:\d{2}$/.test(post.departureTime)) {
    const parsedTime = parse(post.departureTime, "HH:mm", new Date(2026, 0, 1));
    if (isValid(parsedTime)) {
      timeLabel = format(parsedTime, "h:mm a");
    }
  }

  if (post.departureDate) {
    const parsedDate = parseISO(post.departureDate);
    if (isValid(parsedDate)) {
      return `${format(parsedDate, "MMM d")} · ${timeLabel}`;
    }
  }

  return timeLabel;
}

export function formatPostSchedule(post: BuddyPost): string {
  if (post.scheduleFrom) {
    const fromDate = parseISO(post.scheduleFrom);
    if (isValid(fromDate)) {
      if (post.scheduleTo) {
        const toDate = parseISO(post.scheduleTo);
        if (isValid(toDate) && post.scheduleTo !== post.scheduleFrom) {
          return `${format(fromDate, "MMM d")} – ${format(toDate, "MMM d")}`;
        }
      }
      return format(fromDate, "MMM d, yyyy");
    }
  }
  return post.days ?? "Flexible";
}

export const INITIAL_BUDDY_POSTS: BuddyPost[] = [
  {
    id: "seed-1",
    mode: "metro",
    role: "offering",
    author: "Aarav Mehta",
    gender: "male",
    avatarSeed: "aarav-91a8",
    avatarPreset: "masculine",
    pickup: "Indiranagar Metro",
    destination: "Campus North Gate",
    departureDate: "2026-12-09",
    departureTime: "08:30",
    scheduleFrom: "2026-12-09",
    scheduleTo: "2026-12-13",
    contact: "@aarav.m26",
    note: "Purple line + shared auto for last 1.2 km.",
    createdAt: "Today, 8:10 AM",
  },
  {
    id: "seed-2",
    mode: "carpool",
    role: "offering",
    author: "Diya Nair",
    gender: "female",
    avatarSeed: "diya-44b2",
    avatarPreset: "feminine",
    pickup: "HSR Layout Sector 2",
    destination: "Main Academic Block",
    departureDate: "2026-12-09",
    departureTime: "09:00",
    scheduleFrom: "2026-12-09",
    scheduleTo: "2026-12-18",
    seats: 2,
    contact: "@diya.nair",
    note: "Splitting fuel ₹50 per ride; return around 5:30 PM.",
    createdAt: "Today, 9:05 AM",
  },
  {
    id: "seed-3",
    mode: "metro",
    role: "looking",
    author: "Rohan Verma",
    gender: "male",
    avatarSeed: "rohan-77c5",
    avatarPreset: "masculine",
    pickup: "Jayanagar Station",
    destination: "Campus South Gate",
    departureDate: "2026-12-09",
    departureTime: "08:45",
    scheduleFrom: "2026-12-09",
    scheduleTo: "2026-12-14",
    contact: "@rohan_v",
    note: "Looking for 2 people to share last-mile e-rickshaw.",
    createdAt: "Yesterday",
  },
  {
    id: "seed-4",
    mode: "carpool",
    role: "looking",
    author: "Sneha Kulkarni",
    gender: "female",
    avatarSeed: "sneha-33d9",
    avatarPreset: "feminine",
    pickup: "Whitefield ITPL",
    destination: "Engineering Block",
    departureDate: "2026-12-10",
    departureTime: "08:15",
    scheduleFrom: "2026-12-10",
    scheduleTo: "2026-12-16",
    seats: 1,
    contact: "@sneha.k",
    note: "Happy to share fuel cost and toll evenly.",
    createdAt: "Yesterday",
  },
  {
    id: "seed-5",
    mode: "auto",
    role: "offering",
    author: "Karthik Rao",
    gender: "male",
    avatarSeed: "karthik-62f1",
    avatarPreset: "masculine",
    pickup: "Silk Board Junction",
    destination: "Campus East Gate",
    departureDate: "2026-12-09",
    departureTime: "08:40",
    scheduleFrom: "2026-12-09",
    scheduleTo: "2026-12-13",
    seats: 2,
    contact: "@karthik.r",
    note: "Regular shared auto, ₹30 split per person.",
    createdAt: "Today, 7:55 AM",
  },
  {
    id: "seed-6",
    mode: "auto",
    role: "looking",
    author: "Meera Joshi",
    gender: "female",
    avatarSeed: "meera-18e4",
    avatarPreset: "feminine",
    pickup: "Koramangala Water Tank",
    destination: "Main Gate",
    departureDate: "2026-12-09",
    departureTime: "09:15",
    scheduleFrom: "2026-12-09",
    scheduleTo: "2026-12-12",
    seats: 2,
    contact: "@meera_j",
    note: "Looking for 1–2 buddies to share morning auto fare.",
    createdAt: "Yesterday",
  },
];

export const $buddyPosts = persistentJSON<BuddyPost[]>(
  "ecocommute:buddy-posts",
  INITIAL_BUDDY_POSTS,
);

export const $joinedPostIds = persistentJSON<string[]>("ecocommute:joined-posts", []);

export const $boardFilters = map<BoardFilters>({
  mode: "all",
  role: "all",
  query: "",
});

export const $filteredBuddyPosts = computed([$buddyPosts, $boardFilters], (posts, filters) => {
  const q = filters.query.trim().toLowerCase();
  return posts.filter((post) => {
    if (filters.mode !== "all" && post.mode !== filters.mode) return false;
    if (filters.role !== "all" && post.role !== filters.role) return false;
    if (!q) return true;
    const routeText = formatPostRoute(post).toLowerCase();
    return (
      routeText.includes(q) ||
      post.author.toLowerCase().includes(q) ||
      (post.note?.toLowerCase().includes(q) ?? false)
    );
  });
});

export function setBoardFilter<K extends keyof BoardFilters>(key: K, value: BoardFilters[K]) {
  $boardFilters.set({ ...$boardFilters.get(), [key]: value });
}

export function addBuddyPost(input: CreateBuddyPostInput): BuddyPost {
  const randomSeed =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${input.author}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  const newPost: BuddyPost = {
    id: `post-${Date.now()}`,
    mode: input.mode,
    role: input.role,
    author: input.author.trim(),
    gender: input.gender,
    avatarSeed: randomSeed,
    avatarPreset: genderToAvatarPreset(input.gender),
    pickup: input.pickup.trim(),
    destination: input.destination.trim(),
    route: `${input.pickup.trim()} → ${input.destination.trim()}`,
    departureDate: input.departureDate,
    departureTime: input.departureTime,
    scheduleFrom: input.scheduleFrom,
    scheduleTo: input.scheduleTo,
    seats:
      (input.mode === "carpool" || input.mode === "auto") && input.seats && input.seats > 0
        ? input.seats
        : undefined,
    contact: input.contact.trim(),
    note: input.note?.trim() || undefined,
    createdAt: "Just now",
    isOwn: true,
  };

  $buddyPosts.set([newPost, ...$buddyPosts.get()]);
  return newPost;
}

export function removeBuddyPost(id: string) {
  $buddyPosts.set($buddyPosts.get().filter((post) => post.id !== id));
  $joinedPostIds.set($joinedPostIds.get().filter((joinedId) => joinedId !== id));
}

export function toggleJoinPost(id: string): boolean {
  const current = $joinedPostIds.get();
  const isJoined = current.includes(id);
  if (isJoined) {
    $joinedPostIds.set(current.filter((item) => item !== id));
    return false;
  }
  $joinedPostIds.set([...current, id]);
  return true;
}
