import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  CircleCheck,
  ClipboardList,
  HeartHandshake,
  LockKeyhole,
  NotebookPen,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { InstallAppButton } from "@/components/pwa/install-banner";
import {
  CategoryIcon,
  StatusBadge,
} from "@/components/tickets/badges";
import { buttonStyles } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Log what arrived",
    text: "Item, owner, the problem in their own words, and a quick photo. It takes less time than finding a blank clipboard form.",
    detail: "Intake ticket with target date",
  },
  {
    number: "02",
    icon: NotebookPen,
    title: "Work the bench",
    text: "Write short notes as you test and try things. Add minutes if you want the café's volunteer hours to add up at the end of the month.",
    detail: "Time-stamped bench notes",
  },
  {
    number: "03",
    icon: CircleCheck,
    title: "Hand it back",
    text: "Move the ticket to Ready for pickup. The pickup shelf keeps it in view until its owner walks in, and the diagnosis becomes your handover note.",
    detail: "Pickup shelf and fix record",
  },
];

const FEATURES = [
  {
    icon: Search,
    title: "Find any ticket fast",
    text: "Search by item, owner or symptom. Filter by status, category, priority or due date, then sort by whatever helps most on the day.",
  },
  {
    icon: Timer,
    title: "Minutes that add up",
    text: "Each bench note can carry the minutes you spent. Your dashboard turns them into real volunteer hours.",
  },
  {
    icon: LockKeyhole,
    title: "Private by default",
    text: "Tickets, notes and photos are tied to your account and protected by Postgres row-level security. No shared password, no peeking.",
  },
  {
    icon: CircleCheck,
    title: "A pickup shelf that stays current",
    text: "Items waiting for their owner stay in view until they are collected. The front desk always knows what is ready to go home.",
  },
];

const COORDINATOR_POINTS = [
  "Totals across every bench, refreshed as tickets move",
  "Fix rate, open tickets and pickup-ready count",
  "Category mix, so you know what parts to stock",
  "Volunteer directory with roles and workshops",
];

export default function LandingPage() {
  return (
    <div className="paper-grain min-h-dvh">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo />
          <nav
            aria-label="Landing page sections"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#how-it-works"
              className="rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              How it works
            </a>
            <a
              href="#features"
              className="rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              Features
            </a>
            <a
              href="#for-coordinators"
              className="rounded-lg text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              For coordinators
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className={buttonStyles({ variant: "ghost", size: "md" })}
            >
              Sign in
            </Link>
            <Link
              href="/sign-in"
              className={buttonStyles({ size: "md", className: "hidden sm:inline-flex" })}
            >
              Open your bench
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-8 size-[34rem] rounded-full border border-forest/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-28 size-[26rem] rounded-full border border-forest/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 bottom-0 size-80 rounded-full bg-mustard/10 blur-3xl"
          />

          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-28 lg:pt-20">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/80 px-3.5 py-1.5 text-xs font-bold text-ink shadow-[0_1px_0_rgba(24,36,31,0.04)]">
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-clay opacity-50" />
                  <span className="relative inline-flex size-2 rounded-full bg-clay" />
                </span>
                For volunteer repair cafés
              </p>

              <h1 className="mt-6 text-balance font-display text-[3.1rem] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-6xl xl:text-[4.6rem]">
                Every repair deserves a{" "}
                <span className="relative inline-block italic text-clay">
                  second life.
                  <svg
                    viewBox="0 0 300 14"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute -bottom-2 left-0 h-2.5 w-full text-mustard/80"
                  >
                    <path
                      d="M4 9.5C56 3.5 150 2.5 296 7.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-ink/75 sm:text-[1.15rem]">
                Menday is the calm intake desk and bench journal for repair
                cafés. Log what arrives, note what you try, and hand every item
                back with a story — not a sticky note.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/sign-in"
                  className={buttonStyles({
                    size: "lg",
                    className: "h-13 px-6 text-base",
                  })}
                >
                  Open your bench
                  <ArrowRight className="size-4.5" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className={buttonStyles({ variant: "secondary", size: "lg", className: "h-13 px-6 text-base" })}
                >
                  See how it works
                </a>
                <InstallAppButton
                  variant="secondary"
                  size="lg"
                  className="h-13 px-5 text-base"
                />
              </div>

              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-muted">
                <li className="inline-flex items-center gap-2">
                  <Check className="size-4 text-forest" aria-hidden="true" />
                  Google, GitHub or email link
                </li>
                <li className="inline-flex items-center gap-2">
                  <Check className="size-4 text-forest" aria-hidden="true" />
                  Private by default
                </li>
                <li className="inline-flex items-center gap-2">
                  <Check className="size-4 text-forest" aria-hidden="true" />
                  Free to start
                </li>
              </ul>
            </div>

            {/* Bench board illustration */}
            <div
              className="relative mx-auto w-full max-w-md animate-fade-up pb-28 pt-6 [animation-delay:140ms] sm:max-w-lg sm:pb-32"
              role="img"
              aria-label="Illustration of a Menday bench board showing a brass desk lamp being diagnosed, a toaster ready for pickup and a coat waiting for a part."
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-4 inset-y-8 rotate-[2.5deg] rounded-[2.4rem] bg-forest-soft"
              />
              <div
                aria-hidden="true"
                className="absolute -left-2 top-20 hidden size-20 rounded-full bg-mustard/25 blur-2xl sm:block"
              />

              <div className="relative mx-auto w-[94%] -rotate-[1.2deg] rounded-[2rem] border border-line bg-cream p-5 shadow-lifted sm:p-6">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
                  Saturday on the bench
                </p>

                <h2 className="mt-2.5 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  Today at Hackney Fixers
                </h2>

                {/* Active ticket */}
                <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-[0_10px_24px_-20px_rgba(24,36,31,0.5)]">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-900">
                      <Sparkles className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                        <div>
                          <p className="font-semibold leading-snug text-ink">
                            Brass desk lamp
                          </p>
                          <p className="text-xs text-muted">
                            Elena Marsh · Electronics
                          </p>
                        </div>
                        <StatusBadge status="diagnosing" />
                      </div>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
                        Flickers when switched on and cuts out after a few
                        minutes. The cable near the plug feels loose.
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                          <span className="block h-full w-[46%] rounded-full bg-forest" />
                        </span>
                        <span className="text-[0.65rem] font-bold text-muted">
                          Bench note added
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini tickets */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2.5 rounded-xl bg-paper/65 px-3 py-2.5">
                    <CategoryIcon category="appliance" size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        Four-slice toaster
                      </p>
                      <p className="truncate text-[0.7rem] text-muted">
                        Jonah Patel
                      </p>
                    </div>
                    <StatusBadge status="ready" className="hidden sm:inline-flex" />
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[0.65rem] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20 sm:hidden">
                      Ready
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl bg-paper/65 px-3 py-2.5">
                    <CategoryIcon category="clothing" size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        Wool walking coat
                      </p>
                      <p className="truncate text-[0.7rem] text-muted">
                        Marta Lindqvist
                      </p>
                    </div>
                    <StatusBadge status="waiting_part" className="hidden sm:inline-flex" />
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-1 text-[0.65rem] font-bold text-amber-900 ring-1 ring-inset ring-amber-600/25 sm:hidden">
                      Waiting
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-[0.7rem] font-semibold text-muted">
                  <span>3 open · 1 ready for pickup</span>
                  <span className="inline-flex items-center gap-1 text-forest">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    Only you can see this
                  </span>
                </div>
              </div>

              {/* Floating fixed stamp */}
              <div
                aria-hidden="true"
                className="absolute -right-1 -top-1 hidden w-36 rotate-[6deg] rounded-2xl border border-line bg-cream p-3.5 shadow-lifted sm:block"
              >
                <span className="flex size-11 items-center justify-center rounded-full border-2 border-forest text-forest">
                  <Check className="size-5" strokeWidth={3} />
                </span>
                <p className="mt-2 font-display text-lg font-semibold leading-none text-ink">
                  Fixed!
                </p>
                <p className="mt-1 text-[0.68rem] leading-snug text-muted">
                  Toaster is ready for pickup
                </p>
              </div>

              {/* Floating bench note */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 -left-1 hidden w-60 -rotate-[3.5deg] rounded-2xl border border-line bg-cream p-4 shadow-lifted sm:block sm:-left-5"
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-forest-soft text-forest-dark">
                    <NotebookPen className="size-3.5" />
                  </span>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted">
                    Bench note · 25 min
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink">
                  Fitted a new spring from the donor box. All four slots latch
                  cleanly now.
                </p>
                <p className="mt-2 text-[0.65rem] text-muted">
                  Logged by Aisha · 11:02
                </p>
              </div>
            </div>
          </div>

          {/* Promise strip */}
          <div className="relative border-y border-line bg-cream/70">
            <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-7 sm:grid-cols-3 sm:px-8">
              {[
                {
                  icon: Camera,
                  title: "Intake in under a minute",
                  text: "Item, owner, problem and a photo in one short form.",
                },
                {
                  icon: NotebookPen,
                  title: "Notes that stay with the item",
                  text: "No lost paper slips between volunteers or weekends.",
                },
                {
                  icon: HeartHandshake,
                  title: "A handover people trust",
                  text: "The owner hears what was wrong and what you did.",
                },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={
                      index === 0
                        ? "flex items-start gap-3.5"
                        : "flex items-start gap-3.5 sm:border-l sm:border-line sm:pl-6"
                    }
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest-dark">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold leading-snug text-ink">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-muted">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="scroll-mt-24 py-20 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
                The flow
              </p>
              <h2
                id="how-title"
                className="mt-3 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl"
              >
                From doorstep to desk in three calm steps.
              </h2>
              <p className="mt-4 text-pretty text-base leading-relaxed text-muted sm:text-lg">
                Built around the way a repair café actually runs: a queue at
                the door, volunteers at different tables, and one shared need
                to remember what was tried.
              </p>
            </div>

            <ol className="mt-12 grid gap-5 lg:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <li
                    key={step.number}
                    className="relative flex flex-col rounded-3xl border border-line bg-cream p-6 shadow-card sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-5xl font-semibold leading-none tracking-[-0.04em] text-line-strong">
                        {step.number}
                      </span>
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-forest text-cream shadow-[0_12px_24px_-14px_rgba(31,91,72,0.9)]">
                        <Icon className="size-5.5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-7 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-pretty text-sm leading-relaxed text-muted">
                      {step.text}
                    </p>
                    <p className="mt-6 inline-flex items-center gap-2 border-t border-line pt-4 text-xs font-bold text-forest">
                      <Check className="size-3.5" aria-hidden="true" />
                      {step.detail}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          aria-labelledby="features-title"
          className="scroll-mt-24 border-y border-line bg-cream/55 py-20 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-clay-dark">
                  What is inside
                </p>
                <h2
                  id="features-title"
                  className="mt-3 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl"
                >
                  Everything a Saturday bench needs. Nothing it doesn&apos;t.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted">
                No chat threads. No project boards. Just the things that help a
                volunteer pick up an item and know where to start.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Feature highlight */}
              <article className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-forest p-7 text-cream shadow-card md:col-span-2 lg:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-cream/10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 -top-10 size-44 rounded-full border border-cream/10"
                />
                <div className="relative max-w-lg">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-cream/10 text-mustard ring-1 ring-cream/15">
                    <Camera className="size-5.5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em] text-cream">
                    A photo at intake, kept private
                  </h3>
                  <p className="mt-3 text-pretty text-[0.95rem] leading-relaxed text-cream/75">
                    Scratches, missing knobs, the exact model label: a quick
                    picture settles a dozen questions later. Photos live in a
                    private storage bucket and are only shown to the volunteer
                    who logged the ticket.
                  </p>
                </div>

                <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-cream/10 p-3.5 ring-1 ring-cream/10">
                    <div className="flex items-center gap-2.5">
                      <CategoryIcon category="electronics" size="sm" className="bg-cream/15 text-cream" />
                      <div>
                        <p className="text-sm font-semibold text-cream">
                          Brass desk lamp
                        </p>
                        <p className="text-[0.7rem] text-cream/60">
                          Photo attached · JPG, 1.8 MB
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex h-20 items-end justify-center gap-2 rounded-xl bg-gradient-to-b from-cream/5 to-cream/15">
                      <span className="h-9 w-2 rounded-t bg-mustard/80" />
                      <span className="mb-[-2px] h-10 w-16 rounded-t-[1.6rem] bg-mustard/90" />
                      <span className="h-9 w-2 rounded-t bg-mustard/80" />
                    </div>
                  </div>
                  <div className="flex flex-col justify-center gap-2.5 rounded-2xl bg-cream/10 p-4 ring-1 ring-cream/10">
                    {[
                      "JPG, PNG or WebP up to 5 MB",
                      "Checked by file signature, not just the name",
                      "Signed links that expire after an hour",
                      "Deleted with the ticket when you remove it",
                    ].map((line) => (
                      <p key={line} className="flex items-start gap-2 text-xs leading-relaxed text-cream/80">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-mustard" aria-hidden="true" />
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </article>

              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="flex flex-col rounded-3xl border border-line bg-cream p-6 shadow-card sm:p-7"
                  >
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                      {feature.text}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* For coordinators */}
        <section
          id="for-coordinators"
          aria-labelledby="coordinators-title"
          className="scroll-mt-24 py-20 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-4xl bg-forest px-6 py-10 text-cream shadow-lifted sm:px-10 sm:py-12 lg:px-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full border border-cream/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 right-1/3 size-72 rounded-full bg-mustard/10 blur-3xl"
              />

              <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-mustard">
                    For coordinators
                  </p>
                  <h2
                    id="coordinators-title"
                    className="mt-3 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-cream sm:text-5xl"
                  >
                    The whole café in totals. Never in other people&apos;s
                    tickets.
                  </h2>
                  <p className="mt-4 max-w-xl text-pretty text-[0.95rem] leading-relaxed text-cream/75 sm:text-base">
                    Coordinators need to know how many items are waiting, how
                    many were saved and where the hours go. They do not need to
                    read a volunteer&apos;s private notes to get that.
                  </p>

                  <ul className="mt-7 space-y-3">
                    {COORDINATOR_POINTS.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-cream/85">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-mustard/20 text-mustard">
                          <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-7 inline-flex items-start gap-2 rounded-2xl bg-cream/10 px-4 py-3 text-xs leading-relaxed text-cream/70 ring-1 ring-cream/10">
                    <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-mustard" aria-hidden="true" />
                    Admin is a role in the database, not a switch in the
                    browser. Ticket details stay behind row-level security.
                  </p>
                </div>

                {/* Sample overview card */}
                <div className="relative">
                  <div className="rounded-3xl border border-cream/15 bg-cream p-5 text-ink shadow-lifted sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-clay-dark">
                          Admin overview
                        </p>
                        <p className="mt-1 font-display text-xl font-semibold tracking-[-0.01em] text-ink">
                          A sample month at the café
                        </p>
                      </div>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-soft text-forest-dark">
                        <ShieldCheck className="size-5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2.5">
                      {[
                        { label: "Tickets", value: "48", icon: ClipboardList },
                        { label: "Fix rate", value: "71%", icon: CircleCheck },
                        { label: "Bench hours", value: "34.5", icon: Users },
                      ].map((metric) => {
                        const Icon = metric.icon;
                        return (
                          <div key={metric.label} className="rounded-2xl bg-paper/70 p-3">
                            <Icon className="size-4 text-moss" aria-hidden="true" />
                            <p className="mt-2.5 font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-ink">
                              {metric.value}
                            </p>
                            <p className="mt-1.5 text-[0.65rem] font-semibold text-muted">
                              {metric.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 space-y-3.5">
                      {[
                        { label: "Electronics", width: "86%" },
                        { label: "Appliances", width: "62%" },
                        { label: "Clothing", width: "44%" },
                        { label: "Bicycles", width: "28%" },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-ink">{row.label}</span>
                            <span className="text-muted">share of repairs</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-paper">
                            <div
                              className="h-full rounded-full bg-clay"
                              style={{ width: row.width }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="mt-5 border-t border-line pt-3.5 text-[0.7rem] leading-relaxed text-muted">
                      Illustrative sample. Your real numbers come from your
                      café&apos;s tickets.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section aria-labelledby="cta-title" className="pb-20 pt-2 sm:pb-28">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 text-center sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
              <HeartHandshake className="size-5.5" aria-hidden="true" />
            </span>
            <h2
              id="cta-title"
              className="mt-5 text-balance font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] sm:text-5xl"
            >
              Ready to open the bench?
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
              Start with one ticket. Sign in with Google, GitHub or an email
              magic link. The landing page is free — your first repair is
              waiting.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/sign-in"
                className={buttonStyles({ size: "lg", className: "h-13 px-6 text-base" })}
              >
                Open your bench
                <ArrowRight className="size-4.5" aria-hidden="true" />
              </Link>
              <Link
                href="/sign-in"
                className={buttonStyles({ variant: "secondary", size: "lg", className: "h-13 px-6 text-base" })}
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-cream/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              A calmer bench for repair cafés that give things another go.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-muted">
            <Link href="/sign-in" className="rounded-lg transition-colors hover:text-ink">
              Sign in
            </Link>
            <Link href="/dashboard" className="rounded-lg transition-colors hover:text-ink">
              Open dashboard
            </Link>
            <a href="#how-it-works" className="rounded-lg transition-colors hover:text-ink">
              How it works
            </a>
          </nav>
        </div>
        <div className="border-t border-line/80">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>© {new Date().getFullYear()} Menday. Made for volunteers.</p>
            <p>Repair cafés, church halls and community workshops welcome.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
