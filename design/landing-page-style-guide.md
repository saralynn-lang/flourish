# Flourish — Landing Page Style Guide

> **Version:** 1.0  
> **Status:** Ratified by Lead  
> **Target:** Marketing site at `/` (unauthenticated)

---

## 1. Page Structure

```
┌─────────────────────────────────────────────────┐
│  NAV                                            │
├─────────────────────────────────────────────────┤
│  HERO                                           │
│  [Headline + Subtitle + CTA + Dashboard Preview]│
├─────────────────────────────────────────────────┤
│  VALUE PROP                                     │
│  [3-column: Unified OS, AI Coach, Premium UX]   │
├─────────────────────────────────────────────────┤
│  MODULE SHOWCASE                                │
│  [8 module cards in animated grid]              │
├─────────────────────────────────────────────────┤
│  HOW IT WORKS                                   │
│  [3-step: Sign Up → Personalize → Flourish]     │
├─────────────────────────────────────────────────┤
│  TESTIMONIALS / SOCIAL PROOF                    │
│  [Carousel of quotes]                           │
├─────────────────────────────────────────────────┤
│  PRICING                                        │
│  [Core ($19/mo) vs Premium ($190/yr) cards]     │
├─────────────────────────────────────────────────┤
│  FAQ                                            │
│  [Accordion list]                               │
├─────────────────────────────────────────────────┤
│  FINAL CTA                                      │
│  ["Start flourishing today" + button]           │
├─────────────────────────────────────────────────┤
│  FOOTER                                         │
│  [Logo, links, copyright]                       │
└─────────────────────────────────────────────────┘
```

---

## 2. Hero Section

### Layout
- **Full viewport height** (min-height: 90vh)
- **Centered content** column, max-width 720px
- **Background:** Warm gradient from `--color-secondary-50` to white, subtle radial glow in `--color-primary-100` near center
- **Dark mode:** Gradient from `--color-secondary-900` to `--color-secondary-800`, glow in `--color-primary-800`

### Headline
- **Text:** "Your life, flourishing."
- **Font:** `--font-display`, `--text-6xl` (mobile: `--text-4xl`), weight 700
- **Color:** `--color-secondary-700` (dark: `--color-secondary-200`)
- **Highlight word:** "flourishing" in `--color-primary-500`
- **Animation:** Text fades up and in on load (600ms, staggered by word)

### Subtitle
- **Text:** "One AI coach for your life, career, and growth. Replace a dozen apps with a single, intelligent companion."
- **Font:** `--font-body`, `--text-xl` (mobile: `--text-lg`), weight 400
- **Color:** `--color-secondary-500`
- **Max width:** 560px
- **Margin-top:** `--space-6`

### CTA Buttons
- **Layout:** Horizontal flex, centered, gap `--space-4`
- **Primary:** "Start Free Trial" — `--color-primary-500` bg, white text, large button
- **Secondary:** "See how it works" — ghost button with `--color-secondary-700` text, arrow icon
- **Margin-top:** `--space-8`

### Dashboard Preview
- **Type:** High-fidelity screenshot or illustration of the dashboard
- **Style:** Floating above a subtle shadow, slight 3D rotate on hover
- **Border radius:** `--radius-xl`
- **Shadow:** `--shadow-xl`
- **Max width:** 900px
- **Animation:** Floats up from below on scroll (reveal animation)

---

## 3. Value Proposition Section

### Layout
- **3-column grid** (mobile: stacked)
- **Each column:** Icon + Title + Description
- **Background:** White (light), `--color-secondary-900` (dark)

### Column Content
1. **🧠 All-in-One OS:** "Journaling, habits, goals, coaching — in one beautiful interface."
2. **🤖 AI That Knows You:** "Learns your patterns, values, and goals. Gets smarter every day."
3. **✨ Premium Experience:** "Thoughtfully designed. Dark mode. Private by default."

### Style
- **Icons:** 48px, `--color-primary-400`, centered
- **Titles:** `--text-xl`, `--font-display`, weight 600, `--color-secondary-700`
- **Descriptions:** `--text-base`, `--color-secondary-500`
- **Card style:** No visible card — clean typography layout

---

## 4. Module Showcase

### Layout
- **2×4 grid** of module cards (mobile: 2×4 or 1×8 scroll)
- **Each card:** Module icon + name + one-line description
- **Interactive:** Cards animate on hover (lift + glow in module accent)

### Cards
| Module | Description |
|--------|-------------|
| 🧠 Life Coaching | "Personalized guidance, always available" |
| 💼 Career | "Navigate your professional journey" |
| 💬 Communication | "Prepare for every conversation" |
| ✅ Habits | "Build routines that stick" |
| 📓 Journaling | "Reflect, process, grow" |
| 🎯 Goals | "Set, track, and achieve" |
| 💰 Finance | "Understand your money patterns" |
| 🧘 Wellness | "Track mood, sleep, and balance" |

### Card Style
- **Background:** `--color-secondary-100` (dark: `--color-secondary-800`)
- **Border radius:** `--radius-lg`
- **Padding:** `--space-6`
- **Hover effect:** Elevate shadow, 2px module accent border appears
- **Icon:** 32px, module accent color

---

## 5. How It Works

### Layout
- **3-step horizontal flow** with connecting lines/arrows (mobile: vertical)
- **Numbered:** 1, 2, 3 in large `--font-display` with `--color-primary-200` color

### Steps
1. **Sign Up in Seconds** — "Connect your calendar, set your goals, pick your focus areas."
2. **AI Learns About You** — "Your coach adapts to your patterns, tone, and priorities."
3. **Watch Yourself Flourish** — "Build habits, hit goals, and see your life score climb."

### Style
- **Numbers:** `--text-5xl`, `--font-display`, weight 700, `--color-primary-100` (decorative background)
- **Titles:** `--text-xl`, `--font-display`, weight 600
- **Descriptions:** `--text-base`, `--color-secondary-500`
- **Connecting line:** 2px dashed `--color-secondary-300`

---

## 6. Testimonials Section

### Layout
- **Carousel / horizontal scroll** of testimonial cards
- **3 visible** on desktop, 1 on mobile

### Card
- **Quote:** `--text-lg`, `--font-body`, italic, `--color-secondary-600`
- **Attribution:** Name + role, `--text-sm`, `--color-secondary-500`
- **Avatar:** 48px round
- **Stars:** 5 gold stars above quote
- **Background:** `--color-secondary-100`
- **Border radius:** `--radius-md`

### Placeholder Quotes
> "Flourish replaced Notion, Habitica, and my journal. It's the OS my brain always needed."
> — Sarah K., Product Designer

> "The AI coaching genuinely feels personal. It called me out on a pattern I didn't even notice."
> — Marcus T., Engineering Manager

> "My life score went from 52 to 78 in three months. The data doesn't lie."
> — Priya R., Startup Founder

---

## 7. Pricing Section

### Layout
- **2 pricing cards** side by side (mobile: stacked), with "Core" recommended badge
- **Toggle:** Monthly / Annual (annual = 2 months free)

### Core Plan Card
- **Name:** "Core"
- **Price:** $19/month (or $190/year = $15.83/mo)
- **Features:**
  - AI Life & Career Coach
  - Journaling & Mood Tracking
  - Habit Builder
  - Goal Setting
  - Basic Analytics
- **CTA:** "Start Free Trial"
- **Style:** White card, subtle shadow

### Premium Plan Card
- **Name:** "Premium"
- **Price:** $29/month (or $290/year)
- **Features (Core +):**
  - Financial Planning Module
  - Calendar Integration
  - Advanced Analytics & Insights
  - Priority AI Responses
  - Custom Coach Tone Profiles
- **CTA:** "Start Free Trial"
- **Style:** Slightly elevated, `--color-primary-50` subtle border glow
- **Badge:** "Most Popular" pill in `--color-accent-500`

---

## 8. FAQ Section

### Layout
- **Accordion** list, max-width 680px, centered
- **8-10 questions** covering product, privacy, pricing, AI

### Style
- **Question:** `--text-lg`, `--font-display`, weight 600, `--color-secondary-700`
- **Answer:** `--text-base`, `--font-body`, `--color-secondary-500`
- **Chevron:** Right-aligned, rotates 180° on expand
- **Divider:** `1px solid --color-secondary-200` between items
- **Animation:** Answer slides down (250ms ease-out)

### Sample Questions
1. "What makes Flourish different from other coaching apps?"
2. "Is my data private and secure?"
3. "How does the AI learn about me?"
4. "Can I use Flourish with my therapist/coach?"
5. "What happens during the free trial?"
6. "Do I need to use all 8 modules?"
7. "Is there a mobile app?"
8. "Can I export my data?"

---

## 9. Final CTA Section

### Layout
- **Full-width band**, warm gradient background
- **Centered text + CTA button**
- **Background:** Gradient from `--color-primary-500` to `--color-primary-700`

### Content
- **Headline:** "Ready to flourish?"
- **Subtitle:** "Start your free 14-day trial. No credit card required."
- **Button:** White pill button, `--color-primary-500` text
- **Trust signals:** "No credit card • Cancel anytime • 256-bit encryption"

---

## 10. Footer

### Layout
- **4-column grid** (mobile: 2-column, then stacked)
- **Background:** `--color-secondary-900`

### Columns
1. **Brand:** Logo (light variant) + "Your AI life and career OS"
2. **Product:** Features, Modules, Pricing, Changelog
3. **Company:** About, Blog, Careers, Press
4. **Legal:** Privacy Policy, Terms of Service, Cookie Policy

### Style
- **Column titles:** `--text-sm`, weight 600, `--color-secondary-300`
- **Links:** `--text-sm`, `--color-secondary-400`, hover: `--color-secondary-200`
- **Bottom bar:** Copyright + "Made with ❤️" + Social icons

---

## 11. Navigation Bar

### Layout
- **Fixed top,** 72px height
- **Content:** Logo (left) + Links (center) + CTA (right)
- **Mobile:** Logo + Hamburger menu

### Style
- **Background:** Transparent on hero, solid `--color-secondary-50` on scroll (with backdrop blur)
- **Links:** `--text-sm`, weight 500, `--color-secondary-600`
- **Active link:** `--color-primary-500`, subtle underline
- **CTA:** "Start Free Trial" — small primary button
- **Transition:** Background appears on scroll (300ms fade)

### Links
Features • Modules • Pricing • FAQ

---

## 12. Motion & Animation Guidelines

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Hero headline | Fade up + in, word stagger | 600ms | ease-out |
| Hero CTA | Fade in, delayed 400ms | 400ms | ease-out |
| Dashboard preview | Float up on scroll reveal | 800ms | ease-out |
| Section headers | Fade up on scroll into view | 500ms | ease-out |
| Module cards | Scale + fade stagger on scroll | 400ms each | ease-out |
| Testimonial carousel | Slide + fade | 400ms | ease |
| Pricing toggle | Crossfade prices | 250ms | ease |
| FAQ accordion | Slide down | 250ms | ease-out |

---

## 13. Color Usage on Landing Page

| Element | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Page background | `--color-secondary-50` (warm cream) | `--color-secondary-900` |
| Section backgrounds | Alternating white / `--color-secondary-50` | Alternating `--color-secondary-900` / `--color-secondary-800` |
| Primary CTAs | `--color-primary-500` | `--color-primary-300` |
| Text headings | `--color-secondary-700` | `--color-secondary-200` |
| Body text | `--color-secondary-500` | `--color-secondary-300` |
| Cards | White + `--shadow-sm` | `--color-secondary-800` + `--shadow-sm-dark` |
| FAQ background | `--color-secondary-100` | `--color-secondary-800` |
| Final CTA band | `--color-primary-500` to `--color-primary-700` gradient | Same (brand gradient) |
| Footer | `--color-secondary-900` | `--color-secondary-900` |
