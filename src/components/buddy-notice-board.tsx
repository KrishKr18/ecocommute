"use client";

import * as React from "react";
import { useStore } from "@nanostores/react";
import { format } from "date-fns";
import { type DateRange } from "react-day-picker";
import {
  CalendarIcon,
  CalendarRangeIcon,
  CarIcon,
  CarTaxiFrontIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  TrainFrontIcon,
  Trash2Icon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useHydrated } from "@/hooks/use-hydrated";
import { createAvatarDataUri, resolvePostAvatarPreset, type Gender } from "@/lib/avatar";
import {
  $boardFilters,
  $filteredBuddyPosts,
  $joinedPostIds,
  INITIAL_BUDDY_POSTS,
  addBuddyPost,
  formatPostDeparture,
  formatPostRoute,
  formatPostSchedule,
  removeBuddyPost,
  setBoardFilter,
  toggleJoinPost,
  type BuddyMode,
  type BuddyRole,
} from "@/stores/notice-board";

const MODE_OPTIONS = [
  { label: "Metro Buddy", value: "metro" },
  { label: "Carpool", value: "carpool" },
  { label: "Auto Rickshaw", value: "auto" },
];

const ROLE_OPTIONS = [
  { label: "Offering Ride / Buddy", value: "offering" },
  { label: "Looking for Ride / Buddy", value: "looking" },
];

const MODE_META: Record<BuddyMode, { label: string; icon: LucideIcon }> = {
  metro: { label: "Metro", icon: TrainFrontIcon },
  carpool: { label: "Carpool", icon: CarIcon },
  auto: { label: "Auto", icon: CarTaxiFrontIcon },
};

type FormErrorKey =
  | "author"
  | "pickup"
  | "destination"
  | "departureDate"
  | "departureTime"
  | "contact";

type FormErrors = Partial<Record<FormErrorKey, string>>;

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatRangeButtonLabel(range: DateRange | undefined): string {
  if (!range?.from) return "Pick active dates";
  if (range.to && range.to.getTime() !== range.from.getTime()) {
    return `${format(range.from, "MMM d")} – ${format(range.to, "MMM d, yyyy")}`;
  }
  return format(range.from, "PPP");
}

export function BuddyNoticeBoard() {
  const hydrated = useHydrated();
  const storePosts = useStore($filteredBuddyPosts);
  const storeJoinedIds = useStore($joinedPostIds);
  const filters = useStore($boardFilters);

  const posts = hydrated ? storePosts : INITIAL_BUDDY_POSTS;
  const joinedIds = hydrated ? storeJoinedIds : [];

  const [open, setOpen] = React.useState(false);
  const [dateOpen, setDateOpen] = React.useState(false);
  const [rangeOpen, setRangeOpen] = React.useState(false);

  const [mode, setMode] = React.useState<BuddyMode>("metro");
  const [role, setRole] = React.useState<BuddyRole>("offering");
  const [author, setAuthor] = React.useState("");
  const [gender, setGender] = React.useState<Gender>("male");
  const [pickup, setPickup] = React.useState("");
  const [destination, setDestination] = React.useState("");
  const [departureDate, setDepartureDate] = React.useState<Date | undefined>(undefined);
  const [departureTime, setDepartureTime] = React.useState("08:30");
  const [scheduleRange, setScheduleRange] = React.useState<DateRange | undefined>(undefined);
  const [seats, setSeats] = React.useState("2");
  const [contact, setContact] = React.useState("");
  const [note, setNote] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});

  function clearError(field: FormErrorKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function resetForm() {
    setMode("metro");
    setRole("offering");
    setAuthor("");
    setGender("male");
    setPickup("");
    setDestination("");
    setDepartureDate(new Date());
    setDepartureTime("08:30");
    setScheduleRange(undefined);
    setSeats("2");
    setContact("");
    setNote("");
    setErrors({});
  }

  function handleDialogChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && !departureDate) {
      setDepartureDate(new Date());
    }
    if (!nextOpen) {
      setDateOpen(false);
      setRangeOpen(false);
      setErrors({});
    }
  }

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();

    const nextErrors: FormErrors = {};
    if (!author.trim()) nextErrors.author = "Enter your name.";
    if (!pickup.trim()) nextErrors.pickup = "Enter a pickup point.";
    if (!destination.trim()) nextErrors.destination = "Enter a destination.";
    if (!departureDate) nextErrors.departureDate = "Pick a departure date.";
    if (!departureTime.trim()) nextErrors.departureTime = "Select a time.";
    if (!contact.trim()) nextErrors.contact = "Enter your campus handle.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const parsedSeats = Number.parseInt(seats, 10);
    const departureIso = format(departureDate!, "yyyy-MM-dd");
    const scheduleFromIso = scheduleRange?.from
      ? format(scheduleRange.from, "yyyy-MM-dd")
      : departureIso;
    const scheduleToIso = scheduleRange?.to
      ? format(scheduleRange.to, "yyyy-MM-dd")
      : scheduleFromIso;

    addBuddyPost({
      mode,
      role,
      author,
      gender,
      pickup,
      destination,
      departureDate: departureIso,
      departureTime,
      scheduleFrom: scheduleFromIso,
      scheduleTo: scheduleToIso,
      seats:
        (mode === "carpool" || mode === "auto") && Number.isFinite(parsedSeats) && parsedSeats > 0
          ? Math.min(6, parsedSeats)
          : undefined,
      contact,
      note,
    });

    toast.add({
      title: "Buddy post published",
      description: "Your listing is now live on the campus notice board.",
      type: "success",
    });

    resetForm();
    setOpen(false);
  }

  function handleJoin(id: string, postAuthor: string, postContact: string) {
    const joined = toggleJoinPost(id);
    if (joined) {
      toast.add({
        title: `Joined ${postAuthor}'s commute`,
        description: `Reach out at ${postContact} to coordinate pickup.`,
        type: "success",
      });
    } else {
      toast.add({
        title: "Left commute buddy request",
        type: "info",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>Campus Commute Buddy Board</CardTitle>
            <CardDescription>
              Find metro, carpool, and auto rickshaw buddies along your route.
            </CardDescription>
          </div>

          <Dialog open={open} onOpenChange={handleDialogChange}>
            <DialogTrigger render={<Button />}>
              <PlusIcon data-icon="inline-start" />
              Post Buddy Notice
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Post Commute Buddy Notice</DialogTitle>
                <DialogDescription>
                  Share your pickup, destination, and schedule so nearby students can join.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreatePost} className="flex flex-col gap-5">
                <FieldGroup>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel>Commute Mode</FieldLabel>
                      <Select
                        items={MODE_OPTIONS}
                        value={mode}
                        onValueChange={(val) => {
                          if (val === "metro" || val === "carpool" || val === "auto") {
                            setMode(val);
                          }
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {MODE_OPTIONS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel>Listing Type</FieldLabel>
                      <Select
                        items={ROLE_OPTIONS}
                        value={role}
                        onValueChange={(val) => {
                          if (val === "offering" || val === "looking") {
                            setRole(val);
                          }
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {ROLE_OPTIONS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field data-invalid={!!errors.author || undefined}>
                      <FieldLabel htmlFor="buddy-author">Your Name</FieldLabel>
                      <Input
                        id="buddy-author"
                        placeholder="e.g. Ananya Sharma"
                        aria-invalid={!!errors.author || undefined}
                        value={author}
                        onChange={(e) => {
                          setAuthor(e.target.value);
                          clearError("author");
                        }}
                      />
                      <FieldError>{errors.author}</FieldError>
                    </Field>

                    <Field>
                      <FieldTitle id="buddy-gender-label">Gender</FieldTitle>
                      <ToggleGroup
                        aria-labelledby="buddy-gender-label"
                        variant="outline"
                        spacing={2}
                        value={[gender]}
                        onValueChange={(vals) => {
                          const next = vals[0];
                          if (next === "male" || next === "female" || next === "other") {
                            setGender(next);
                          }
                        }}
                      >
                        <ToggleGroupItem value="male">Male</ToggleGroupItem>
                        <ToggleGroupItem value="female">Female</ToggleGroupItem>
                        <ToggleGroupItem value="other">Other</ToggleGroupItem>
                      </ToggleGroup>
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field data-invalid={!!errors.pickup || undefined}>
                      <FieldLabel htmlFor="buddy-pickup">Pickup Location</FieldLabel>
                      <Input
                        id="buddy-pickup"
                        placeholder="e.g. Koramangala 4th Block"
                        aria-invalid={!!errors.pickup || undefined}
                        value={pickup}
                        onChange={(e) => {
                          setPickup(e.target.value);
                          clearError("pickup");
                        }}
                      />
                      <FieldError>{errors.pickup}</FieldError>
                    </Field>

                    <Field data-invalid={!!errors.destination || undefined}>
                      <FieldLabel htmlFor="buddy-destination">Destination</FieldLabel>
                      <Input
                        id="buddy-destination"
                        placeholder="e.g. Campus Main Gate"
                        aria-invalid={!!errors.destination || undefined}
                        value={destination}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          clearError("destination");
                        }}
                      />
                      <FieldError>{errors.destination}</FieldError>
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field data-invalid={!!errors.departureDate || undefined}>
                      <FieldLabel>Departure Date</FieldLabel>
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger
                          render={
                            <Button
                              variant="outline"
                              data-empty={!departureDate}
                              aria-invalid={!!errors.departureDate || undefined}
                              className="w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                            />
                          }
                        >
                          <CalendarIcon data-icon="inline-start" />
                          {departureDate ? format(departureDate, "PPP") : "Pick departure date"}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={departureDate}
                            onSelect={(nextDate) => {
                              setDepartureDate(nextDate);
                              clearError("departureDate");
                              if (nextDate) setDateOpen(false);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <FieldError>{errors.departureDate}</FieldError>
                    </Field>

                    <Field data-invalid={!!errors.departureTime || undefined}>
                      <FieldLabel htmlFor="buddy-time">Departure Time</FieldLabel>
                      <Input
                        id="buddy-time"
                        type="time"
                        aria-invalid={!!errors.departureTime || undefined}
                        value={departureTime}
                        onChange={(e) => {
                          setDepartureTime(e.target.value);
                          clearError("departureTime");
                        }}
                      />
                      <FieldError>{errors.departureTime}</FieldError>
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel>Active Days (Date Range)</FieldLabel>
                      <Popover open={rangeOpen} onOpenChange={setRangeOpen}>
                        <PopoverTrigger
                          render={
                            <Button
                              variant="outline"
                              data-empty={!scheduleRange?.from}
                              className="w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                            />
                          }
                        >
                          <CalendarRangeIcon data-icon="inline-start" />
                          {formatRangeButtonLabel(scheduleRange)}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="range"
                            selected={scheduleRange}
                            onSelect={setScheduleRange}
                            numberOfMonths={1}
                          />
                        </PopoverContent>
                      </Popover>
                      <FieldDescription>
                        Leave blank to use the departure date only.
                      </FieldDescription>
                    </Field>

                    {mode === "carpool" || mode === "auto" ? (
                      <Field>
                        <FieldLabel htmlFor="buddy-seats">Seats</FieldLabel>
                        <Input
                          id="buddy-seats"
                          type="number"
                          min={1}
                          max={6}
                          value={seats}
                          onChange={(e) => setSeats(e.target.value)}
                        />
                      </Field>
                    ) : null}
                  </div>

                  <Field data-invalid={!!errors.contact || undefined}>
                    <FieldLabel htmlFor="buddy-contact">Campus Handle / Contact</FieldLabel>
                    <Input
                      id="buddy-contact"
                      placeholder="e.g. @ananya.cs27 or hostel ext"
                      aria-invalid={!!errors.contact || undefined}
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        clearError("contact");
                      }}
                    />
                    <FieldError>{errors.contact}</FieldError>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="buddy-note">Note (optional)</FieldLabel>
                    <Textarea
                      id="buddy-note"
                      placeholder="Last-mile split, return timing, or pickup landmark..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </Field>
                </FieldGroup>

                <DialogFooter showCloseButton>
                  <Button type="submit">Publish Post</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Separator />

        <div className="flex flex-col gap-3 pt-1 lg:flex-row lg:items-center lg:justify-between">
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={2}
            aria-label="Filter by role"
            value={[filters.role]}
            onValueChange={(vals) => {
              const next = vals[0];
              if (next === "all" || next === "offering" || next === "looking") {
                setBoardFilter("role", next);
              }
            }}
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="offering">Offering</ToggleGroupItem>
            <ToggleGroupItem value="looking">Looking</ToggleGroupItem>
          </ToggleGroup>

          <InputGroup className="lg:max-w-xs">
            <InputGroupAddon align="inline-start">
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Search pickup, destination, or name..."
              value={filters.query}
              onChange={(e) => setBoardFilter("query", e.target.value)}
            />
          </InputGroup>
        </div>
      </CardHeader>

      <CardContent>
        <Tabs
          value={filters.mode}
          onValueChange={(val) => {
            if (val === "all" || val === "metro" || val === "carpool" || val === "auto") {
              setBoardFilter("mode", val);
            }
          }}
        >
          <TabsList>
            <TabsTrigger value="all">All Rides</TabsTrigger>
            <TabsTrigger value="metro">Metro</TabsTrigger>
            <TabsTrigger value="carpool">Carpool</TabsTrigger>
            <TabsTrigger value="auto">Auto (Rickshaw)</TabsTrigger>
          </TabsList>

          <TabsContent value={filters.mode} className="pt-4">
            {posts.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <UsersIcon />
                  </EmptyMedia>
                  <EmptyTitle>No matching buddy posts</EmptyTitle>
                  <EmptyDescription>
                    Clear your filters or publish a new metro, carpool, or auto rickshaw listing for
                    your route.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setBoardFilter("mode", "all");
                      setBoardFilter("role", "all");
                      setBoardFilter("query", "");
                    }}
                  >
                    Clear Filters
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {posts.map((post) => {
                  const isJoined = joinedIds.includes(post.id);
                  const modeMeta = MODE_META[post.mode];
                  const ModeIcon = modeMeta.icon;
                  const avatarPreset = resolvePostAvatarPreset(post);

                  return (
                    <Card key={post.id} size="sm">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage
                                src={createAvatarDataUri(
                                  post.avatarSeed ?? `${post.id}-${post.author}`,
                                  avatarPreset,
                                )}
                                alt={post.author}
                              />
                              <AvatarFallback>{getInitials(post.author)}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col gap-0.5">
                              <CardTitle>{post.author}</CardTitle>
                              <CardDescription>{post.createdAt}</CardDescription>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="secondary">
                              <ModeIcon data-icon="inline-start" />
                              {modeMeta.label}
                            </Badge>
                            <Badge variant={post.role === "offering" ? "default" : "outline"}>
                              {post.role === "offering" ? "Offering" : "Looking"}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="flex flex-col gap-2.5 text-sm">
                        <div className="flex items-start gap-2 font-medium">
                          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                          <span>{formatPostRoute(post)}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <ClockIcon className="size-3.5" />
                            {formatPostDeparture(post)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <CalendarRangeIcon className="size-3.5" />
                            {formatPostSchedule(post)}
                          </span>
                          {post.seats ? (
                            <span className="flex items-center gap-1.5">
                              <UsersIcon className="size-3.5" />
                              {post.seats} seat{post.seats > 1 ? "s" : ""}
                            </span>
                          ) : null}
                        </div>

                        {post.note ? (
                          <p className="text-xs text-muted-foreground">{post.note}</p>
                        ) : null}
                      </CardContent>

                      <CardFooter className="justify-between gap-2 border-t pt-3">
                        <span className="truncate font-mono text-xs text-muted-foreground">
                          {isJoined ? `Contact: ${post.contact}` : post.contact}
                        </span>

                        <div className="flex items-center gap-2">
                          {post.isOwn ? (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Delete post"
                              onClick={() => {
                                removeBuddyPost(post.id);
                                toast.add({
                                  title: "Post removed",
                                  type: "info",
                                });
                              }}
                            >
                              <Trash2Icon />
                            </Button>
                          ) : null}

                          <Button
                            size="sm"
                            variant={isJoined ? "secondary" : "default"}
                            onClick={() => handleJoin(post.id, post.author, post.contact)}
                          >
                            {isJoined ? <CheckIcon data-icon="inline-start" /> : null}
                            {isJoined ? "Joined" : "Join / Contact"}
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
