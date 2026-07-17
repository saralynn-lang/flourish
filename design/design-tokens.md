# Flourish — Design Tokens

> **Version:** 1.0  
> **Last Updated:** 2026-07-17  
> **Status:** Ratified by Lead

---

## 1. Brand Identity

**Brand Name:** Flourish  
**Tagline:** Your AI life and career OS  
**Brand Personality:** Warm, premium, intelligent, calm, growth-oriented  
**Design Inspirations:** Notion (minimalism), Apple Health (data viz warmth), Linear (precision), Headspace (calm)

### Logo

| Asset | Path | Usage |
|-------|------|-------|
| Icon | `logo-icon.png` | App icon, favicon, small badges |
| Wordmark | `logo-wordmark.png` | Header, hero, footer, marketing |

**Clear Space:** Minimum padding around logo = height of the "F" in wordmark  
**Minimum Icon Size:** 32×32px (digital), 16×16px (favicon)

---

## 2. Color Palette

### Primary Colors

| Token | Hex | HSL | Usage |
|-------|-----|-----|-------|
| `--color-primary-50` | `#E8F5EE` | `152° 40% 93%` | Lightest backgrounds |
| `--color-primary-100` | `#C5E6D4` | `152° 40% 84%` | Subtle surfaces |
| `--color-primary-200` | `#9ED3B8` | `152° 40% 72%` | Hover states |
| `--color-primary-300` | `#72BF9B` | `152° 40% 60%` | Selected states |
| `--color-primary-400` | `#4CAC81` | `152° 40% 49%` | Borders, focus rings |
| `--color-primary-500` | `#1B5E3B` | `152° 55% 24%` | **Primary brand color** |
| `--color-primary-600` | `#164B30` | `152° 55% 19%` | Hover dark |
| `--color-primary-700` | `#113825` | `152° 55% 14%` | Pressed dark |
| `--color-primary-800` | `#0C2519` | `152° 55% 10%` | Dark mode surface |
| `--color-primary-900` | `#07120D` | `152° 55% 5%` | Darkest backgrounds |

### Secondary (Warm Neutral)

| Token | Hex | HSL | Usage |
|-------|-----|-----|-------|
| `--color-secondary-50` | `#FBF8F4` | `36° 40% 97%` | Page background (light) |
| `--color-secondary-100` | `#F5EDE3` | `36° 40% 93%` | Card backgrounds |
| `--color-secondary-200` | `#EDDFCE` | `36° 40% 87%` | Subtle dividers |
| `--color-secondary-300` | `#D4C4AB` | `36° 30% 75%` | Inactive states |
| `--color-secondary-400` | `#B8A58C` | `36° 22% 64%` | Secondary text |
| `--color-secondary-500` | `#8C7A65` | `36° 22% 47%` | Body text on light |
| `--color-secondary-600` | `#6B5D4F` | `36° 15% 36%` | Muted text |
| `--color-secondary-700` | `#4A4037` | `36° 15% 25%` | Headings |
| `--color-secondary-800` | `#2E2721` | `36° 15% 16%` | Dark mode body |
| `--color-secondary-900` | `#1A1510` | `36° 15% 8%` | Dark mode background |

### Accent — Gold / Sunrise

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-accent-400` | `#F0A83E` | Accent highlights, badges |
| `--color-accent-500` | `#D48C1A` | Primary accent, CTAs |
| `--color-accent-600` | `#B07114` | Hover accent |

---

## 3. Module Color System

Each of the 8 Flourish modules has a distinct accent color for tab bars, icons, and data visualizations. These are **vibrant but refined** — desaturated enough to feel premium.

| Module | Accent Name | Hex | HSL |
|--------|------------|-----|-----|
| 🧠 Life Coaching | Sage | `#4A9E7B` | `155° 37% 45%` |
| 💼 Career | Indigo | `#5B6FB8` | `227° 39% 54%` |
| 💬 Communication | Coral | `#D4726A` | `5° 54% 62%` |
| ✅ Habits | Amber | `#D4933C` | `35° 63% 53%` |
| 📓 Journaling | Teal | `#4A9E9E` | `180° 36% 45%` |
| 🎯 Goals | Violet | `#8B6BAE` | `270° 30% 55%` |
| 💰 Finance | Emerald | `#3D8B5E` | `145° 39% 39%` |
| 🧘 Wellness | Rose | `#C4728C` | `345° 40% 61%` |

### Module Color Usage
- Module icons in sidebar/tab bar use the module accent
- Data viz (charts, progress rings) use the module's accent as the primary series color
- Module detail pages use a subtle tint of the accent as header background
- Module cards on dashboard have a 2px left-border in module accent

---

## 4. Typography System

### Font Stack

| Role | Font | Weight | Fallback |
|------|------|--------|----------|
| Display / Headings | **Plus Jakarta Sans** | 400–700 | system-ui, sans-serif |
| Body / UI | **Inter** | 400–600 | system-ui, sans-serif |
| Monospace | **JetBrains Mono** | 400–500 | ui-monospace, monospace |

**Font Import (Google Fonts):**
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
```

### Type Scale

| Token | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `--text-xs` | 0.75rem (12px) | 1rem (16px) | 400 | Labels, captions, badges |
| `--text-sm` | 0.875rem (14px) | 1.25rem (20px) | 400 | Secondary body, metadata |
| `--text-base` | 1rem (16px) | 1.5rem (24px) | 400 | Body text, inputs |
| `--text-lg` | 1.125rem (18px) | 1.75rem (28px) | 500 | Large body, card titles |
| `--text-xl` | 1.25rem (20px) | 1.75rem (28px) | 600 | Section headers |
| `--text-2xl` | 1.5rem (24px) | 2rem (32px) | 600 | Page titles (H3) |
| `--text-3xl` | 1.875rem (30px) | 2.25rem (36px) | 700 | Page headings (H2) |
| `--text-4xl` | 2.25rem (36px) | 2.75rem (44px) | 700 | Hero headings (H1) |
| `--text-5xl` | 3rem (48px) | 3.5rem (56px) | 700 | Landing hero only |
| `--text-6xl` | 3.75rem (60px) | 4.25rem (68px) | 700 | Marketing super-headline |

### Font Family Tokens

```css
--font-display: 'Plus Jakarta Sans', system-ui, sans-serif;
--font-body: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, monospace;
```

---

## 5. Spacing System

Based on a 4px grid:

| Token | Value | Usage |
|-------|-------|-------|
| `--space-0` | 0 | — |
| `--space-1` | 4px (0.25rem) | Tightest gap (icon+text) |
| `--space-2` | 8px (0.5rem) | Compact gap |
| `--space-3` | 12px (0.75rem) | Standard inline gap |
| `--space-4` | 16px (1rem) | Default spacing, card padding |
| `--space-5` | 20px (1.25rem) | Relaxed gap |
| `--space-6` | 24px (1.5rem) | Section spacing, card padding lg |
| `--space-8` | 32px (2rem) | Large section gap |
| `--space-10` | 40px (2.5rem) | Page section divider |
| `--space-12` | 48px (3rem) | Major layout gaps |
| `--space-16` | 64px (4rem) | Hero padding |
| `--space-20` | 80px (5rem) | Landing section padding |

---

## 6. Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 6px | Inputs, small buttons, tags |
| `--radius-md` | 10px | Cards, modals, panels |
| `--radius-lg` | 16px | Large cards, dashboard widgets |
| `--radius-xl` | 24px | Hero sections, marketing cards |
| `--radius-full` | 9999px | Pills, avatars, progress bars |

---

## 7. Shadows

### Light Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-xs` | `0 1px 2px rgba(0,0,0,0.04)` | Subtle card lift |
| `--shadow-sm` | `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` | Cards, dropdowns |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04)` | Modals, elevated cards |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.06), 0 4px 6px rgba(0,0,0,0.04)` | Navigation, drawers |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.08), 0 8px 10px rgba(0,0,0,0.04)` | Highest elevation |

### Dark Mode

| Token | Value |
|-------|-------|
| `--shadow-xs-dark` | `0 1px 2px rgba(0,0,0,0.3)` |
| `--shadow-sm-dark` | `0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)` |
| `--shadow-md-dark` | `0 4px 6px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)` |
| `--shadow-lg-dark` | `0 10px 15px rgba(0,0,0,0.5), 0 4px 6px rgba(0,0,0,0.3)` |
| `--shadow-xl-dark` | `0 20px 25px rgba(0,0,0,0.5), 0 8px 10px rgba(0,0,0,0.3)` |

---

## 8. Transitions & Motion

| Token | Value | Usage |
|-------|-------|-------|
| `--transition-fast` | 150ms ease | Hover states, micro-interactions |
| `--transition-base` | 250ms ease | Page transitions, modals |
| `--transition-slow` | 400ms ease | Onboarding flows, expanded panels |
| `--transition-spring` | 400ms cubic-bezier(0.34, 1.56, 0.64, 1) | Bouncy reveals |

---

## 9. Dark Mode Palette

Dark mode inverts the neutral scale and adjusts primary tones for readability.

| Role | Light | Dark |
|------|-------|------|
| Page background | `--color-secondary-50` (#FBF8F4) | `--color-secondary-900` (#1A1510) |
| Surface / Card | `--color-secondary-100` (#F5EDE3) | `--color-secondary-800` (#2E2721) |
| Border | `--color-secondary-200` (#EDDFCE) | `--color-secondary-700` (#4A4037) |
| Body text | `--color-secondary-500` (#8C7A65) | `--color-secondary-300` (#D4C4AB) |
| Heading text | `--color-secondary-700` (#4A4037) | `--color-secondary-200` (#EDDFCE) |
| Muted text | `--color-secondary-600` (#6B5D4F) | `--color-secondary-400` (#B8A58C) |
| Primary (adjusted) | `--color-primary-500` (#1B5E3B) | `--color-primary-300` (#72BF9B) |

---

## 10. CSS Custom Properties (Copy-Paste)

```css
:root {
  /* === Primary === */
  --color-primary-50: #E8F5EE;
  --color-primary-100: #C5E6D4;
  --color-primary-200: #9ED3B8;
  --color-primary-300: #72BF9B;
  --color-primary-400: #4CAC81;
  --color-primary-500: #1B5E3B;
  --color-primary-600: #164B30;
  --color-primary-700: #113825;
  --color-primary-800: #0C2519;
  --color-primary-900: #07120D;

  /* === Secondary (Warm Neutrals) === */
  --color-secondary-50: #FBF8F4;
  --color-secondary-100: #F5EDE3;
  --color-secondary-200: #EDDFCE;
  --color-secondary-300: #D4C4AB;
  --color-secondary-400: #B8A58C;
  --color-secondary-500: #8C7A65;
  --color-secondary-600: #6B5D4F;
  --color-secondary-700: #4A4037;
  --color-secondary-800: #2E2721;
  --color-secondary-900: #1A1510;

  /* === Accent (Gold) === */
  --color-accent-400: #F0A83E;
  --color-accent-500: #D48C1A;
  --color-accent-600: #B07114;

  /* === Module Accents === */
  --color-life-coaching: #4A9E7B;
  --color-career: #5B6FB8;
  --color-communication: #D4726A;
  --color-habits: #D4933C;
  --color-journaling: #4A9E9E;
  --color-goals: #8B6BAE;
  --color-finance: #3D8B5E;
  --color-wellness: #C4728C;

  /* === Typography === */
  --font-display: 'Plus Jakarta Sans', system-ui, sans-serif;
  --font-body: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* === Type Scale === */
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;
  --text-4xl: 2.25rem;
  --text-5xl: 3rem;
  --text-6xl: 3.75rem;

  /* === Spacing === */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;

  /* === Border Radius === */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* === Shadows (Light) === */
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.04);
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.06), 0 4px 6px rgba(0,0,0,0.04);
  --shadow-xl: 0 20px 25px rgba(0,0,0,0.08), 0 8px 10px rgba(0,0,0,0.04);

  /* === Transitions === */
  --transition-fast: 150ms ease;
  --transition-base: 250ms ease;
  --transition-slow: 400ms ease;
  --transition-spring: 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* === Dark Mode === */
.dark, [data-theme="dark"] {
  --color-secondary-50: #1A1510;
  --color-secondary-100: #2E2721;
  --color-secondary-200: #4A4037;
  --color-secondary-300: #D4C4AB;
  --color-secondary-400: #B8A58C;
  --color-secondary-500: #D4C4AB;
  --color-secondary-600: #B8A58C;
  --color-secondary-700: #EDDFCE;
  --color-secondary-800: #2E2721;
  --color-secondary-900: #1A1510;
  --color-primary-500: #72BF9B;
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.3);
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.5), 0 4px 6px rgba(0,0,0,0.3);
  --shadow-xl: 0 20px 25px rgba(0,0,0,0.5), 0 8px 10px rgba(0,0,0,0.3);
}
```
