# 🔥 Terracotta Forge - Design System Documentation

## Overview

**Terracotta Forge** is a warm industrial brutalism design system for the NexusCode competitive programming platform. It combines the raw, unpolished aesthetic of brutalist design with the warmth of terracotta clay, creating a unique visual identity that stands out from typical cold, blue-tinted coding platforms.

---

## Design Philosophy

### Core Principles

1. **Warm Industrial Brutalism**
   - Raw, honest materials (thick borders, harsh shadows)
   - Warm color palette (terracotta instead of cold blues)
   - No unnecessary decoration or softness
   - Function-first, but with personality

2. **Forge Metaphor**
   - Coding as craftsmanship (like forging metal)
   - Heat and energy (glowing effects, ember particles)
   - Strength and durability (thick borders, solid shapes)
   - Transformation (molten hover states)

3. **Distinctive Identity**
   - Immediately recognizable
   - Different from LeetCode, HackerRank, Codeforces
   - Memorable and bold
   - Professional yet approachable

---

## Color Palette

### Primary Colors

```css
Pure Black:     #0a0a0a  /* Main background */
Charcoal:       #1a1a1a  /* Surface/card background */
Terracotta:     #c96442  /* Primary accent color */
```

### Terracotta Variations

```css
Terracotta Light:  #e07a54  /* Hover states */
Terracotta Dark:   #a84d2f  /* Borders, shadows */
Terracotta Glow:   rgba(201, 100, 66, 0.4)  /* Glowing effects */
```

### Text Colors

```css
Off-White:      #f5f5f5  /* Primary text */
Cool Gray:      #9ca3af  /* Secondary text */
Muted Gray:     #6b7280  /* Tertiary text */
Disabled Gray:  #4b5563  /* Disabled states */
```

### Semantic Colors

```css
Success Green:  #4ade80  /* Accepted, success states */
Warning Amber:  #fbbf24  /* Warnings, medium difficulty */
Danger Red:     #ef4444  /* Errors, hard difficulty */
Info Blue:      #60a5fa  /* Information, links */
```

### Usage Guidelines

- **Background**: Always use Pure Black (#0a0a0a) for main background
- **Surfaces**: Use Charcoal (#1a1a1a) for cards, modals, elevated surfaces
- **Accents**: Use Terracotta (#c96442) sparingly for primary actions, highlights
- **Text**: Use Off-White (#f5f5f5) for primary text, Cool Gray (#9ca3af) for secondary

---

## Typography System

### Font Families

**Three distinct fonts for hierarchy:**

1. **Space Grotesk** (Headings)
   - Weight: 900 (Black)
   - Usage: H1, H2, H3, H4, H5, H6
   - Character: Bold, geometric, tech-forward
   - Transform: UPPERCASE
   - Letter-spacing: -0.02em (tight)

2. **Inter** (Sub-headings & UI)
   - Weight: 700 (Bold)
   - Usage: Navigation, buttons, labels, sub-headings
   - Character: Clean, modern, readable
   - Letter-spacing: 0.02em (slightly loose)

3. **JetBrains Mono** (Body & Code)
   - Weight: 400-500 (Regular-Medium)
   - Usage: Body text, code blocks, monospace elements
   - Character: Technical, monospace, clear
   - Letter-spacing: Normal

### Type Scale

```css
H1: 48px / 900 weight / Space Grotesk / UPPERCASE
H2: 36px / 900 weight / Space Grotesk / UPPERCASE
H3: 28px / 900 weight / Space Grotesk / UPPERCASE
H4: 24px / 900 weight / Space Grotesk / UPPERCASE
H5: 20px / 900 weight / Space Grotesk / UPPERCASE
H6: 18px / 900 weight / Space Grotesk / UPPERCASE

Body: 16px / 400 weight / JetBrains Mono
Small: 14px / 400 weight / JetBrains Mono
Tiny: 12px / 400 weight / JetBrains Mono

Button: 16px / 700 weight / Inter / UPPERCASE
Label: 14px / 700 weight / Inter
```

### Typography Rules

- **Headings**: Always uppercase, always Space Grotesk, always 900 weight
- **Body**: Always JetBrains Mono for technical feel
- **UI Elements**: Always Inter for clarity
- **Code**: Always JetBrains Mono with syntax highlighting

---

## Spacing System

### Base Unit: 4px

```css
xs:   4px   (0.25rem)
sm:   8px   (0.5rem)
md:   16px  (1rem)
lg:   24px  (1.5rem)
xl:   32px  (2rem)
2xl:  48px  (3rem)
3xl:  64px  (4rem)
4xl:  96px  (6rem)
```

### Component Spacing

```css
Card Padding:        24px (lg)
Button Padding:      16px 24px (md lg)
Input Padding:       12px 16px
Modal Padding:       32px (xl)
Section Spacing:     64px (3xl)
Element Spacing:     16px (md)
```

---

## Border System

### Border Widths

```css
Thin:    1px   /* Subtle dividers */
Medium:  2px   /* Input fields */
Thick:   3px   /* Cards, primary elements */
Heavy:   4px   /* Navigation, emphasis */
```

### Border Radius

```css
All Elements:  0px  /* Sharp, brutalist edges */
Exceptions:    50%  /* Only for circular elements (avatars, particles) */
```

### Border Colors

```css
Default:   rgba(201, 100, 66, 0.3)  /* Subtle terracotta */
Hover:     rgba(201, 100, 66, 0.6)  /* Brighter terracotta */
Solid:     #c96442                   /* Full terracotta */
```

---

## Shadow System

### Brutalist Shadows (No Blur)

```css
Default:   6px 6px 0px rgba(201, 100, 66, 0.3)
Hover:     10px 10px 0px rgba(201, 100, 66, 0.5)
Active:    2px 2px 0px rgba(201, 100, 66, 0.3)
Heavy:     12px 12px 0px rgba(0, 0, 0, 0.8)
```

### Shadow Rules

- **No blur**: All shadows are hard-edged offset shadows
- **Offset only**: Shadows move down and right (positive X and Y)
- **Color**: Use terracotta with opacity for colored shadows
- **Depth**: Larger offset = more elevation

---

## Component Library

### 1. Cards

**Visual Style:**
- Background: Charcoal (#1a1a1a)
- Border: 3px solid Terracotta (#c96442)
- Shadow: 6px 6px 0px rgba(201, 100, 66, 0.3)
- Radius: 0px (sharp corners)

**Hover State:**
- Transform: translate(-4px, -4px)
- Shadow: 10px 10px 0px rgba(201, 100, 66, 0.5)
- Border: Terracotta Light (#e07a54)
- Molten glow effect (gradient sweep)

**Usage:**
- Problem cards
- Contest cards
- Dashboard widgets
- Content containers

---

### 2. Buttons

#### Primary Button (Forge Glow)

**Visual Style:**
- Background: Terracotta (#c96442)
- Color: Pure Black (#0a0a0a)
- Border: 3px solid Terracotta Dark (#a84d2f)
- Shadow: 4px 4px 0px rgba(0, 0, 0, 0.5)
- Padding: 16px 24px
- Font: Inter 700, UPPERCASE
- Letter-spacing: 0.05em

**Hover State:**
- Background: Terracotta Light (#e07a54)
- Transform: translate(-2px, -2px)
- Shadow: 6px 6px 0px rgba(0, 0, 0, 0.7)
- Radial glow expansion (from center)

**Active State:**
- Transform: translate(2px, 2px)
- Shadow: 2px 2px 0px rgba(201, 100, 66, 0.3)

#### Ghost Button

**Visual Style:**
- Background: Transparent
- Border: 2px solid Terracotta (#c96442)
- Color: Terracotta (#c96442)

**Hover State:**
- Background: rgba(201, 100, 66, 0.1)
- Border: Terracotta Light (#e07a54)
- Transform: translate(-2px, -2px)

---

### 3. Difficulty Badges (Hexagonal Forge Stamps)

**Shape:**
- Hexagonal clip-path: `polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)`
- Size: 50px × 50px
- Font: Space Grotesk 900, 1.2rem

**Easy (Green):**
- Background: #4ade80
- Shadow: 0 0 15px rgba(74, 222, 128, 0.6)
- Text: Pure Black

**Medium (Amber):**
- Background: #fbbf24
- Shadow: 0 0 15px rgba(251, 191, 36, 0.6)
- Text: Pure Black

**Hard (Red):**
- Background: #ef4444
- Shadow: 0 0 15px rgba(239, 68, 68, 0.6)
- Text: Pure Black

---

### 4. Navigation

**Visual Style:**
- Background: Charcoal (#1a1a1a)
- Border: 4px solid Terracotta (#c96442)
- Shadow: 6px 6px 0px rgba(201, 100, 66, 0.3)
- No backdrop blur (solid)

**Nav Links:**
- Font: Inter 700
- Color: Cool Gray (#9ca3af)
- Padding: 8px 16px

**Active/Hover State:**
- Color: Terracotta (#c96442)
- Underline: 3px solid Terracotta
- Underline animates from left (width: 0 → 100%)
- Transition: 0.3s ease

---

### 5. Input Fields

**Visual Style:**
- Background: Charcoal (#1a1a1a)
- Border: 2px solid Terracotta (#c96442)
- Radius: 0px (sharp)
- Color: Off-White (#f5f5f5)
- Padding: 12px 16px
- Font: JetBrains Mono 400

**Focus State:**
- Border: Terracotta Light (#e07a54)
- No box-shadow (brutalist)
- Background: Slightly lighter charcoal

**Placeholder:**
- Color: Muted Gray (#6b7280)
- Opacity: 0.6

---

### 6. Tables

**Header:**
- Background: Charcoal (#1a1a1a)
- Border-bottom: 3px solid Terracotta (#c96442)
- Font: Inter 700, UPPERCASE
- Letter-spacing: 0.05em
- Color: Off-White (#f5f5f5)

**Rows:**
- Border-bottom: 1px solid rgba(201, 100, 66, 0.3)
- Hover: Background Charcoal Hover (#252525)

**Cells:**
- Padding: 16px
- Font: JetBrains Mono 400
- Color: Off-White (#f5f5f5)

---

### 7. Modals

**Visual Style:**
- Background: Charcoal (#1a1a1a)
- Border: 3px solid Terracotta (#c96442)
- Shadow: 10px 10px 0px rgba(201, 100, 66, 0.5)
- Radius: 0px (sharp)
- No backdrop blur

**Header:**
- Border-bottom: 2px solid Terracotta (#c96442)
- Padding: 24px
- Font: Space Grotesk 900, UPPERCASE

**Body:**
- Padding: 32px
- Font: JetBrains Mono 400

---

### 8. Dropdowns

**Visual Style:**
- Background: Charcoal (#1a1a1a)
- Border: 3px solid Terracotta (#c96442)
- Shadow: 6px 6px 0px rgba(201, 100, 66, 0.3)
- Radius: 0px (sharp)
- Padding: 8px

**Items:**
- Padding: 12px 16px
- Hover: Background rgba(201, 100, 66, 0.1)
- Active: Background rgba(201, 100, 66, 0.2)

---

### 9. Tags

**Visual Style:**
- Background: rgba(201, 100, 66, 0.15)
- Border: 1px solid Terracotta (#c96442)
- Radius: 0px (sharp)
- Color: Terracotta (#c96442)
- Font: JetBrains Mono 400, UPPERCASE
- Font-size: 0.75rem (12px)
- Letter-spacing: 0.05em
- Padding: 4px 8px

---

### 10. Code Editor (Ember Syntax)

**Background:**
- Pure Black (#0a0a0a)
- Border-left: 4px solid Terracotta (#c96442)
- Radius: 0px (sharp)
- Padding: 16px
- Font: JetBrains Mono 400

**Syntax Highlighting:**
```css
Keywords:   #c96442  (Terracotta) - function, const, let, if, etc.
Strings:    #4ade80  (Green) - "text", 'text'
Numbers:    #fbbf24  (Amber) - 123, 3.14
Comments:   #9ca3af  (Cool Gray, italic) - // comment
Functions:  #60a5fa  (Blue) - functionName()
Variables:  #f5f5f5  (Off-White) - variableName
```

---

### 11. Pagination

**Page Items:**
- Background: Transparent
- Border: 2px solid Terracotta (#c96442)
- Radius: 0px (sharp)
- Color: Cool Gray (#9ca3af)
- Size: 40px × 40px

**Hover:**
- Border: Terracotta Light (#e07a54)
- Color: Terracotta (#c96442)

**Active:**
- Background: Terracotta (#c96442)
- Border: Terracotta (#c96442)
- Color: Pure Black (#0a0a0a)

---

## Animation System

### 1. Grid Distortion (Background)

**Effect:**
- Interactive grid that warps around mouse cursor
- Canvas-based rendering
- 60px grid spacing
- 150px distortion radius
- 30px distortion strength

**Implementation:**
```javascript
// Vertical and horizontal lines
// Distort based on distance from mouse
// Smooth, continuous animation at 60fps
```

---

### 2. Lava Waves (Background)

**Effect:**
- Flowing terracotta gradient waves at bottom
- SVG-based animation
- 10-second loop
- Smooth undulation

**Colors:**
- Gradient from Terracotta (#c96442) to Terracotta Dark (#a84d2f)
- Opacity: 0.4

**Animation:**
```css
@keyframes lava-flow {
  0%, 100% { d: path1 }
  50% { d: path2 }
}
```

---

### 3. Ember Particles (Background)

**Effect:**
- Floating glowing particles rising upward
- 20 concurrent particles
- Random horizontal drift
- 5-10 second duration
- Fade out at top

**Particle Style:**
- Size: 4px × 4px
- Color: Terracotta (#c96442)
- Glow: 0 0 10px #c96442
- Shape: Circle

**Animation:**
```css
@keyframes ember-rise {
  0% { bottom: -10px; opacity: 1 }
  100% { bottom: 100vh; opacity: 0 }
}
```

---

### 4. Molten Glow (Card Hover)

**Effect:**
- Gradient sweep across card on hover
- Left to right animation
- Terracotta glow

**Implementation:**
```css
.card::before {
  content: '';
  background: linear-gradient(90deg, transparent, rgba(201, 100, 66, 0.2), transparent);
  width: 0 → 100%;
  transition: 0.5s ease;
}
```

---

### 5. Forge Glow (Button Hover)

**Effect:**
- Radial glow expands from center on hover
- Creates "hot metal" effect

**Implementation:**
```css
.button::before {
  content: '';
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3), transparent);
  width: 0 → 300px;
  height: 0 → 300px;
  transition: 0.5s ease;
}
```

---

### 6. Hammer Strike (Success Animation)

**Effect:**
- Rotation and translation animation
- Simulates hammer striking anvil
- Used for successful submissions

**Animation:**
```css
@keyframes forge-hammer-strike {
  0%, 100% { rotate: 0deg; translateY: 0 }
  25% { rotate: -45deg; translateY: -10px }
  50% { rotate: 0deg; translateY: 0 }
  75% { rotate: 45deg; translateY: -10px }
}
```

---

### 7. Sliding Underline (Navigation)

**Effect:**
- Underline slides in from left on hover
- 3px thick terracotta line

**Animation:**
```css
.nav-link::after {
  width: 0 → 100%;
  transition: 0.3s ease;
}
```

---

## Layout System

### Grid System

**12-column grid:**
```css
Container: max-width 1280px
Gutter: 24px
Columns: 12
Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px
```

### Page Structure

```
┌─────────────────────────────────────┐
│         Navigation Bar              │ 80px height
├─────────────────────────────────────┤
│                                     │
│         Main Content Area           │ Flexible
│         (Grid/Flex Layout)          │
│                                     │
├─────────────────────────────────────┤
│            Footer                   │ 120px height
└─────────────────────────────────────┘
```

### Component Layouts

**Problem List:**
```
┌──────────────────────────────────────┐
│  Filters  │  Search  │  Sort         │
├──────────────────────────────────────┤
│  ┌────────────────────────────────┐  │
│  │  Problem Card                  │  │
│  │  [Badge] Title                 │  │
│  │  Acceptance | Difficulty       │  │
│  └────────────────────────────────┘  │
│  ┌────────────────────────────────┐  │
│  │  Problem Card                  │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

**Problem Details:**
```
┌──────────────┬───────────────────────┐
│              │                       │
│  Description │   Code Editor         │
│              │                       │
│  Examples    │   Language Selector   │
│              │                       │
│  Constraints │   Submit Button       │
│              │                       │
└──────────────┴───────────────────────┘
```

---

## Responsive Design

### Breakpoints

```css
Mobile:     < 768px
Tablet:     768px - 1024px
Desktop:    > 1024px
Wide:       > 1440px
```

### Mobile Adaptations

**Typography:**
- H1: 36px (down from 48px)
- H2: 28px (down from 36px)
- Body: 14px (down from 16px)

**Spacing:**
- Reduce all spacing by 25%
- Card padding: 16px (down from 24px)
- Section spacing: 48px (down from 64px)

**Components:**
- Stack navigation vertically
- Full-width cards
- Reduce border thickness to 2px
- Smaller shadows (4px 4px instead of 6px 6px)

**Animations:**
- Disable grid distortion (performance)
- Reduce ember particles to 10 (performance)
- Keep lava waves (lightweight)

---

## Accessibility

### Color Contrast

**WCAG AA Compliance:**
- Text on background: 7:1 (AAA)
- Terracotta on black: 4.8:1 (AA)
- Off-white on charcoal: 12:1 (AAA)

### Focus States

**Keyboard Navigation:**
- All interactive elements have visible focus
- Focus ring: 3px solid Terracotta (#c96442)
- Focus offset: 2px
- No outline removal

### Screen Readers

**Semantic HTML:**
- Proper heading hierarchy (H1 → H6)
- ARIA labels for icons
- Alt text for images
- Role attributes for custom components

### Motion

**Reduced Motion:**
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Performance

### Optimization Strategies

**CSS:**
- Minimize repaints (use transform instead of position)
- Use will-change for animated elements
- Avoid expensive properties (box-shadow with blur)

**JavaScript:**
- RequestAnimationFrame for animations
- Throttle mouse events (grid distortion)
- Limit particle count (20 max)

**Images:**
- WebP format with fallbacks
- Lazy loading for below-fold content
- Responsive images with srcset

**Fonts:**
- Preload critical fonts
- Font-display: swap
- Subset fonts (Latin only)

### Performance Targets

```
First Contentful Paint:  < 1.5s
Time to Interactive:     < 3.5s
Largest Contentful Paint: < 2.5s
Cumulative Layout Shift:  < 0.1
First Input Delay:        < 100ms
```

---

## Implementation Guide

### File Structure

```
src/styles/themes/terracotta-forge.less
├── Variables (colors, spacing, typography)
├── Base styles (html, body, resets)
├── Typography (headings, body, code)
├── Components
│   ├── Cards
│   ├── Buttons
│   ├── Navigation
│   ├── Forms
│   ├── Tables
│   ├── Modals
│   └── Badges
├── Animations
│   ├── Grid distortion
│   ├── Lava waves
│   ├── Ember particles
│   └── Hover effects
└── Utilities (helpers, overrides)
```

### Integration Steps

1. **Import theme file:**
   ```less
   @import './themes/terracotta-forge.less';
   ```

2. **Set default theme:**
   ```javascript
   theme: 'terracotta-forge'
   ```

3. **Add data attribute:**
   ```javascript
   document.documentElement.setAttribute('data-theme', 'terracotta-forge')
   ```

4. **Initialize animations:**
   ```javascript
   if (this.isForgeTheme) {
     this.initForgeBackground()
   }
   ```

---

## Design Tokens (CSS Variables)

```css
/* Colors */
--nexus-bg: #0a0a0a;
--nexus-surface: #1a1a1a;
--nexus-primary: #c96442;
--nexus-text-primary: #f5f5f5;

/* Spacing */
--nexus-space-xs: 4px;
--nexus-space-sm: 8px;
--nexus-space-md: 16px;
--nexus-space-lg: 24px;

/* Typography */
--nexus-font-heading: "Space Grotesk", sans-serif;
--nexus-font-body: "JetBrains Mono", monospace;
--nexus-font-ui: "Inter", sans-serif;

/* Borders */
--nexus-border-thin: 1px;
--nexus-border-medium: 2px;
--nexus-border-thick: 3px;

/* Shadows */
--nexus-shadow-brutal: 6px 6px 0px rgba(201, 100, 66, 0.3);
--nexus-shadow-brutal-hover: 10px 10px 0px rgba(201, 100, 66, 0.5);

/* Transitions */
--nexus-transition: all 0.3s ease;
--nexus-transition-fast: all 0.15s ease;
```

---

## Brand Guidelines

### Logo Usage

**Primary Logo:**
- Use on Pure Black (#0a0a0a) background
- Minimum size: 120px width
- Clear space: 24px on all sides

**Logo Colors:**
- Primary: Terracotta (#c96442)
- Secondary: Off-White (#f5f5f5)
- Monochrome: Off-White only

### Voice & Tone

**Brand Voice:**
- Bold and confident
- Technical but approachable
- Warm and encouraging
- Honest and direct

**Writing Style:**
- Active voice
- Short sentences
- Technical accuracy
- Encouraging language

---

## Comparison with Competitors

### vs LeetCode
- **Warmer**: Terracotta vs cold blue
- **Bolder**: Thick borders vs thin lines
- **More unique**: Industrial forge theme vs generic tech
- **Better animations**: Interactive grid vs static

### vs HackerRank
- **Sharper**: Brutalist edges vs rounded corners
- **More distinctive**: Hexagonal badges vs circles
- **More cohesive**: Unified theme vs mixed styles

### vs Codeforces
- **Modern**: Contemporary design vs dated UI
- **Polished**: Professional quality vs basic styling
- **Engaging**: Interactive effects vs static

### vs CodeChef
- **Memorable**: Strong visual identity vs generic
- **Premium**: High-quality design vs standard
- **Better UX**: Smooth interactions vs clunky

---

## Future Enhancements

### Planned Features

1. **Dark/Light Mode Toggle**
   - Light version with parchment background
   - Inverted color scheme
   - Maintain brutalist aesthetic

2. **Custom Themes**
   - User-selectable accent colors
   - Adjustable border thickness
   - Animation intensity controls

3. **Advanced Animations**
   - Particle effects on submission success
   - Forge hammer animation for achievements
   - Molten metal loading states

4. **Accessibility Improvements**
   - High contrast mode
   - Dyslexia-friendly font option
   - Keyboard shortcut overlay

---

## Resources

### Design Files
- Figma: [Link to Figma file]
- Preview: `design-experiments/terracotta-forge/preview.html`
- Documentation: This file

### Fonts
- Space Grotesk: [Google Fonts](https://fonts.google.com/specimen/Space+Grotesk)
- Inter: [Google Fonts](https://fonts.google.com/specimen/Inter)
- JetBrains Mono: [Google Fonts](https://fonts.google.com/specimen/JetBrains+Mono)

### Inspiration
- Brutalist architecture
- Industrial design
- Forge/metalworking aesthetics
- Warm minimalism

---

## Changelog

### Version 1.0.0 (Current)
- Initial design system
- Complete component library
- Background animations
- Full theme integration

---

## Credits

**Design System:** Terracotta Forge v1.0
**Created:** May 2026
**Platform:** NexusCode Online Judge
**Theme:** Warm Industrial Brutalism

---

**Welcome to the Forge!** 🔥
