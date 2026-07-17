# Flourish — UI Component Specifications

> **Version:** 1.0  
> **Status:** Ratified by Lead  
> **Framework:** React + Tailwind CSS + TanStack

---

## 1. Component Philosophy

- **Premium minimalism:** Every component feels intentional. Remove chrome, keep clarity.
- **Progressive disclosure:** Show the essential; reveal detail on interaction.
- **Warm + data:** Soft curved cards, human-friendly colors, but precise data viz.
- **Dark-first:** Every component must work in dark mode from day one.
- **Accessible:** WCAG AA minimum. All interactive elements have focus states.

---

## 2. Dashboard — `/dashboard`

The dashboard is the user's morning "home base" — a glanceable summary of their day and growth.

### Layout
```
┌─────────────────────────────────────────────────────┐
│  [Sidebar]  │  Dashboard Content                    │
│  (collapsed │                                       │
│   by default│  ┌─ Greeting ──────────────────────┐  │
│   on mobile)│  │ Good morning, Alex ☀️           │  │
│             │  │ "You've been consistent..."     │  │
│             │  └─────────────────────────────────┘  │
│             │                                       │
│             │  ┌─ Daily Snapshot ────────────────┐  │
│             │  │ [Mood] [Habits 3/5] [Focus]     │  │
│             │  └─────────────────────────────────┘  │
│             │                                       │
│             │  ┌─ Module Cards (2×4 grid) ───────┐  │
│             │  │ [Life] [Career] [Comm] [Habits] │  │
│             │  │ [Journal] [Goals] [Finance] [Well]│ │
│             │  └─────────────────────────────────┘  │
│             │                                       │
│             │  ┌─ AI Insight ────────────────────┐  │
│             │  │ "Your communication score..."   │  │
│             │  └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

### Component: GreetingCard
- **Header:** `--text-3xl`, `--font-display`, weight 700, color `--color-secondary-700` (dark: `--color-secondary-200`)
- **Subtext:** AI-generated personalized greeting, `--text-base`, `--font-body`, color `--color-secondary-500`
- **Background:** Subtle gradient from `--color-primary-50` to transparent
- **Border radius:** `--radius-lg`
- **Padding:** `--space-6`

### Component: DailySnapshot
- **Layout:** Horizontal flex row, 3 stat cards
- **Each stat:** Icon (24px) + label + value
- **Mood selector:** 5 emoji faces in a row, selected one scales up
- **Habits ring:** SVG donut chart, `--color-habits` stroke, `--color-secondary-200` track
- **Focus timer:** Large number + "min" label

### Component: ModuleCard
- **Size:** ~160×120px, responsive
- **Left border accent:** 3px solid, color = module accent
- **Icon:** Module icon, 28px, module accent color
- **Title:** `--text-lg`, `--font-display`, weight 600
- **Subtitle:** `--text-sm`, `--color-secondary-500`
- **Hover:** Elevate with `--shadow-md`, scale 1.02, transition 200ms
- **Border radius:** `--radius-md`

### Component: AIInsightCard
- **Layout:** Card with left gold accent bar (`--color-accent-500`)
- **Icon:** Sparkle icon in gold
- **Text:** `--text-base`, `--font-body`, italic feel
- **Action:** "View details →" link in `--color-primary-500`
- **Background:** `--color-secondary-100` (dark: `--color-secondary-800`)

---

## 3. Onboarding Flow — `/onboarding`

A multi-step wizard that feels warm and personal, not like a form.

### Steps:
1. **Welcome** — Logo, animated greeting, "Let's build your Flourish"
2. **Name & Pronouns** — Friendly text input, avatar preview
3. **Focus Areas** — 8 module cards, select 3–5 that matter most
4. **Goals** — "What would you like to work on first?"
5. **Coach Tone** — Slider: Supportive ←→ Direct. Preview messages change in real time.
6. **Ready** — Summary, animated flourish, "Start your journey"

### Component: OnboardingProgress
- **Layout:** Horizontal progress bar at top
- **Steps:** 6 dots connected by lines
- **Active:** Filled `--color-primary-500`
- **Completed:** Filled + checkmark in `--color-primary-300`
- **Pending:** `--color-secondary-300`

### Component: OnboardingCard
- **Max width:** 520px, centered
- **Padding:** `--space-8`
- **Animation:** Slide in from right on step advance (200ms ease-out)
- **Border radius:** `--radius-lg`
- **Shadow:** `--shadow-lg`

### Component: ModuleSelector
- **Layout:** 2×4 grid of module cards
- **Each:** Module icon + name, toggleable
- **Selected:** Full module accent background, white icon
- **Unselected:** `--color-secondary-100` background, muted icon
- **Minimum selection:** 3 (show inline validation)

### Component: ToneSlider
- **Layout:** Horizontal range input, styled
- **Labels:** "Supportive & Gentle" (left) → "Direct & Challenging" (right)
- **Preview bubble:** Shows sample AI message in selected tone
- **Track color:** Gradients from `--color-wellness` (supportive) to `--color-communication` (direct)

---

## 4. Journal Entry — `/journal`

A distraction-free writing experience.

### Layout
```
┌──────────────────────────────────────────┐
│  ← Back to Journal          [Date]  [🔒] │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  What's on your mind today?        │  │
│  │                                    │  │
│  │  [Rich text editor area]           │  │
│  │  [Placeholder: "Start writing..."  │  │
│  │                                    │  │
│  │                                    │  │
│  └────────────────────────────────────┘  │
│                                          │
│  Mood: 😊 😐 😤 😢 🥰                   │
│  Tags: [work] [personal] [+ add]        │
│                                          │
│  ┌─ AI Reflection (after writing) ────┐  │
│  │  "I notice you mentioned..."       │  │
│  │  [Ask a follow-up question]        │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [Save Entry]    [Save & Get Insights]  │
└──────────────────────────────────────────┘
```

### Component: JournalEditor
- **Min height:** 400px
- **No chrome:** No borders, no toolbar — just text area
- **Font:** `--font-body`, `--text-lg`, line-height 1.8 for readability
- **Placeholder:** "What's on your mind, Alex?" in `--color-secondary-400`
- **Focus:** Subtle background shift, no outline ring (accessibility: keep focus-visible for keyboard)
- **Background:** transparent on light, slight warm tint on dark

### Component: MoodPicker
- **Layout:** Row of 5 emoji buttons
- **Size:** 40×40px tap targets
- **Selected:** Scale 1.3, subtle glow in module accent
- **Animation:** Spring bounce on selection

### Component: AIReflection
- **Appearance:** Slides up from bottom after user pauses writing (2s debounce)
- **Style:** Card with `--color-accent-400` left border
- **Tone:** Supportive, curious
- **Max height:** Collapsible, default 120px

---

## 5. Habit Tracker — `/habits`

### Layout
```
┌──────────────────────────────────────────────┐
│  Habits                        [+ New Habit] │
│                                              │
│  ┌─ Today ────────────────────────────────┐  │
│  │  ☑ Morning meditation     🔥 12 days   │  │
│  │  ☐ Evening walk           🔥 5 days    │  │
│  │  ☑ Read 20 mins           🔥 30 days   │  │
│  │  ☐ Drink 8 glasses        🔥 0 days    │  │
│  │  ☑ No phone before bed    🔥 8 days    │  │
│  └─────────────────────────────────────────┘  │
│                                              │
│  ┌─ Weekly Overview ──────────────────────┐  │
│  │  M  T  W  T  F  S  S                  │  │
│  │  ☑  ☑  ☑  ☐  ☑  ☐  ☑  (Meditation)  │  │
│  │  ☐  ☐  ☑  ☐  ☐  ☐  ☐  (Walk)        │  │
│  └─────────────────────────────────────────┘  │
│                                              │
│  ┌─ Streak Calendar (month heatmap) ──────┐  │
│  │     July 2026                          │  │
│  │  [github-style contribution grid]      │  │
│  └─────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

### Component: HabitRow
- **Layout:** Flex row, checkbox + name + streak count
- **Checkbox:** Custom styled — rounded square, module accent when checked
- **Check animation:** Scale bounce + checkmark draw (150ms spring)
- **Streak badge:** Fire emoji + number, `--text-sm`, `--color-accent-500`
- **Swipe left:** Reveals "Edit | Delete" actions

### Component: WeeklyGrid
- **Layout:** 7-column grid (Mon–Sun)
- **Cells:** 36×36px, rounded `--radius-sm`
- **Completed:** Filled module accent
- **Missed:** `--color-secondary-200` background
- **Today:** Ring border in `--color-primary-400`

### Component: HabitHeatmap
- **Layout:** 12×~30 grid (months × days), like GitHub contributions
- **Color scale:** `--color-secondary-200` (none) → `--color-primary-200` → `--color-primary-400` → `--color-primary-500` (most)
- **Tooltip:** On hover, shows date + count

---

## 6. Goal Setting — `/goals`

### Layout
```
┌──────────────────────────────────────────────┐
│  Goals                          [+ New Goal] │
│                                              │
│  ┌─ Quarterly Focus: Q3 2026 ─────────────┐  │
│  │                                        │  │
│  │  🎯 Get promoted to Senior Engineer    │  │
│  │  ████████████░░░░░░░░  60%             │  │
│  │    3 of 5 milestones done              │  │
│  │    └─ ☑ Complete leadership course     │  │
│  │    └─ ☑ Lead 2 projects                │  │
│  │    └─ ☑ Mentor 2 juniors               │  │
│  │    └─ ☐ Present at company all-hands   │  │
│  │    └─ ☐ Get peer feedback (360 review) │  │
│  │                                        │  │
│  │  🧘 Run a half-marathon                │  │
│  │  ██████████░░░░░░░░░░  50%            │  │
│  │    2 of 4 milestones done             │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  ┌─ AI Coach Check-in ─────────────────────┐ │
│  │  "You're 60% to Senior Engineer. The   │  │
│  │   remaining milestones are..."         │  │
│  └─────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

### Component: GoalCard
- **Layout:** Card with goal title, progress bar, milestones
- **Progress bar:** 8px height, `--radius-full`, module accent fill, `--color-secondary-200` track
- **Milestone list:** Indented checklist below progress bar
- **Expand/collapse:** Chevron rotates, content slides
- **Empty state:** "What do you want to achieve?" with a friendly illustration

### Component: GoalProgressBar
- **Height:** 8px (desktop), 10px (touch)
- **Track:** `--color-secondary-200`, full rounded
- **Fill:** Module accent, animated width transition (800ms ease-out on load)
- **Label:** Percentage + fraction below

### Component: AIReflection (Goals)
- **Style:** Card with `--color-accent-400` left border
- **Content:** AI analysis of goal progress, suggestions for next actions
- **Tone:** Encouraging but candid

---

## 7. Analytics View — `/analytics`

### Layout
```
┌──────────────────────────────────────────────────┐
│  Analytics                      [Week] [Month] [Year] │
│                                                   │
│  ┌─ Life Score ───────────────────────────────┐  │
│  │  78 / 100    ↑ 3 from last month           │  │
│  │  [Radar chart: 8 module axes]              │  │
│  └────────────────────────────────────────────┘  │
│                                                   │
│  ┌─ Mood Trends ───┐  ┌─ Module Breakdown ────┐  │
│  │  [Line chart]   │  │  [Horizontal bars]    │  │
│  └─────────────────┘  └───────────────────────┘  │
│                                                   │
│  ┌─ Habit Completion ─────────────────────────┐  │
│  │  [Stacked area chart: habits over time]    │  │
│  └────────────────────────────────────────────┘  │
│                                                   │
│  ┌─ Insights ─────────────────────────────────┐  │
│  │  "Your mood dips on Wednesdays..."         │  │
│  │  "Habit completion is highest on weekends" │  │
│  └────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

### Component: LifeScore
- **Layout:** Large central score + radar chart
- **Score number:** `--text-5xl`, `--font-display`, weight 700, `--color-primary-500`
- **Delta indicator:** Arrow up/down + number, green/red
- **Radar chart:** SVG polygon, 8 axes (one per module), semi-transparent fill in module accent, stroke in module accent
- **Animation:** Radar draws on entrance (600ms ease-out)

### Component: ModuleBreakdown
- **Layout:** Horizontal bar chart
- **Bars:** Module accent colors, `--radius-full`, 24px height
- **Labels:** Module name (left) + score (right)
- **Animation:** Bars grow from 0 on load (staggered 100ms delay per bar)

### Component: MoodTrends
- **Chart type:** Smooth area/line chart
- **X-axis:** Days of week/month
- **Y-axis:** Mood score 1–5
- **Line color:** `--color-primary-400`
- **Area fill:** Gradient from `--color-primary-200` to transparent
- **Grid lines:** `--color-secondary-200`, dashed

### Component: InsightsPanel
- **Layout:** Card list of AI-generated observations
- **Each insight:** Bulb icon + text, `--text-base`
- **Actionable:** "Try this →" call-to-action on relevant insights

---

## 8. Shared / Global Components

### Component: Sidebar
- **Width:** 64px collapsed, 240px expanded
- **Items:** App logo (top), 8 module icons (center), Settings/Profile (bottom)
- **Active indicator:** 3px left bar in module accent
- **Collapse:** Animated width transition, labels fade
- **Background:** `--color-secondary-100` (light), `--color-secondary-800` (dark)

### Component: TopBar
- **Height:** 56px
- **Content:** Page title (left), Search + Notifications + Avatar (right)
- **Background:** Transparent or `--color-secondary-50`
- **Border-bottom:** `1px solid --color-secondary-200`

### Component: Button
- **Variants:** Primary, Secondary, Ghost, Danger
- **Sizes:** sm (32px), md (40px), lg (48px)
- **Primary:** `--color-primary-500` bg, white text, hover: `--color-primary-600`
- **Secondary:** `--color-secondary-200` bg, `--color-secondary-700` text
- **Border radius:** `--radius-sm`
- **Font:** `--font-body`, `--text-sm`, weight 600

### Component: Card
- **Background:** `--color-secondary-100` (light), `--color-secondary-800` (dark)
- **Border:** `1px solid --color-secondary-200` (light), `--color-secondary-700` (dark)
- **Border radius:** `--radius-md` default
- **Padding:** `--space-4` compact, `--space-6` default
- **Shadow:** `--shadow-xs` default, `--shadow-sm` on hover

### Component: Input
- **Height:** 40px (md), 48px (lg)
- **Background:** White (light), `--color-secondary-900` (dark)
- **Border:** `1px solid --color-secondary-300`, focus: `2px solid --color-primary-400`
- **Border radius:** `--radius-sm`
- **Font:** `--font-body`, `--text-base`
- **Placeholder:** `--color-secondary-400`
- **Label:** Above input, `--text-sm`, `--color-secondary-600`, weight 500

### Component: Modal
- **Max width:** 520px
- **Background:** White (light), `--color-secondary-800` (dark)
- **Border radius:** `--radius-lg`
- **Shadow:** `--shadow-xl`
- **Backdrop:** `rgba(0,0,0,0.3)` blur
- **Animation:** Fade in + scale from 0.95 (250ms ease-out)

### Component: Toast
- **Position:** Top-right, 16px from edge
- **Background:** `--color-secondary-800` (dark bg even in light mode)
- **Text:** White, `--text-sm`
- **Border radius:** `--radius-md`
- **Animation:** Slide in from right (300ms spring)

### Component: EmptyState
- **Layout:** Centered column, illustration + text + CTA
- **Illustration:** Line-art style, module accent color
- **Title:** `--text-xl`, `--font-display`, weight 600
- **Subtitle:** `--text-base`, `--color-secondary-500`
- **CTA:** Primary button

---

## 9. Responsive Breakpoints

| Breakpoint | Min Width | Layout |
|-----------|-----------|--------|
| Mobile | 320px | Single column, sidebar hidden, bottom tab bar |
| Tablet | 768px | Sidebar collapsed (icons only), 2-col grid |
| Desktop | 1024px | Full sidebar, 3-col grid where applicable |
| Wide | 1440px | Max content width 1200px, centered |

---

## 10. Iconography

Use **Lucide Icons** (consistent stroke-width, clean line style):
- Module icons to be chosen from Lucide's set
- 24px default, 20px small, 28px large
- Stroke width: 2px
- Color: inherit from context (module accent or neutral)

**Module Icon Mapping:**
| Module | Lucide Icon |
|--------|------------|
| Life Coaching | `Brain` |
| Career | `Briefcase` |
| Communication | `MessageCircle` |
| Habits | `CheckCircle2` |
| Journaling | `BookOpen` |
| Goals | `Target` |
| Finance | `DollarSign` |
| Wellness | `Heart` |
