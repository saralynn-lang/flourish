# Flourish — Design System

> Full brand identity and design system for the Flourish AI life and career OS.
> All assets and specs for the frontend engineering team.

---

## 📁 Directory Structure

```
design/
├── README.md                       ← You are here
├── design-tokens.md                ← Color palette, typography, spacing, shadows, dark mode tokens
├── components.md                   ← UI component specs: all views, shared components, responsive breakpoints
├── landing-page-style-guide.md     ← Landing page layout, sections, animations, copy guidelines
├── logo-icon.png                   ← App icon / favicon base (1024×1024)
├── logo-wordmark.png               ← Horizontal wordmark logo (1536×1024)
├── favicon.png                     ← Favicon source (1024×1024, downscale to 16/32/48)
├── hero-banner.png                 ← Landing page hero background (1536×1024)
├── mockup-dashboard.png            ← Dashboard UI reference (1536×1024)
├── mockup-onboarding.png           ← Onboarding flow reference (1536×1024)
├── mockup-journal.png              ← Journal entry UI reference (1536×1024)
├── mockup-habits.png               ← Habit tracker UI reference (1536×1024)
├── mockup-goals.png                ← Goal setting UI reference (1536×1024)
└── mockup-analytics.png            ← Analytics view UI reference (1536×1024)
```

---

## 🎨 Quick Start for Frontend

### 1. Import the CSS tokens
Copy the `:root` and `.dark` blocks from `design-tokens.md` into your global CSS. This gives you all color, typography, spacing, radius, and shadow variables ready to use in Tailwind or vanilla CSS.

### 2. Fonts
Add to your HTML `<head>`:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### 3. Tailwind Config Extension
```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E8F5EE', 100: '#C5E6D4', 200: '#9ED3B8', 300: '#72BF9B',
          400: '#4CAC81', 500: '#1B5E3B', 600: '#164B30', 700: '#113825',
          800: '#0C2519', 900: '#07120D',
        },
        secondary: {
          50: '#FBF8F4', 100: '#F5EDE3', 200: '#EDDFCE', 300: '#D4C4AB',
          400: '#B8A58C', 500: '#8C7A65', 600: '#6B5D4F', 700: '#4A4037',
          800: '#2E2721', 900: '#1A1510',
        },
        accent: { 400: '#F0A83E', 500: '#D48C1A', 600: '#B07114' },
        module: {
          'life-coaching': '#4A9E7B', career: '#5B6FB8', communication: '#D4726A',
          habits: '#D4933C', journaling: '#4A9E9E', goals: '#8B6BAE',
          finance: '#3D8B5E', wellness: '#C4728C',
        },
      },
      fontFamily: {
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: '6px', md: '10px', lg: '16px', xl: '24px',
      },
    },
  },
};
```

### 4. Icons
Use **Lucide React** (`lucide-react`). Module icon mapping is in `components.md` §10.

### 5. Component Specs
Read `components.md` for detailed layouts and interaction specs for each view (dashboard, onboarding, journal, habits, goals, analytics) plus shared components (buttons, cards, modals, etc.).

### 6. Landing Page
Read `landing-page-style-guide.md` for the full marketing site structure, section-by-section specs, copy guidelines, and animation timings.

---

## 🎯 Design Principles

1. **Premium minimalism** — every element intentional, no clutter
2. **Warm + data** — human-friendly colors with precise data viz
3. **Dark-first** — all components work in dark mode from day one
4. **Accessible** — WCAG AA minimum, focus states everywhere
5. **Progressive disclosure** — show essential, reveal detail on interaction

---

## 📐 Key Numbers

| Token | Value |
|-------|-------|
| Primary brand | `#1B5E3B` (deep green) |
| Page background | `#FBF8F4` (warm cream) |
| Accent gold | `#D48C1A` |
| Card radius | 10px (`--radius-md`) |
| Base font size | 16px (`--text-base`) |
| Body font | Inter, 400 weight |
| Display font | Plus Jakarta Sans, 600–700 |
| Grid base | 4px |
| Sidebar collapsed | 64px |
| Sidebar expanded | 240px |
| Top bar height | 56px |
| Module count | 8 |
