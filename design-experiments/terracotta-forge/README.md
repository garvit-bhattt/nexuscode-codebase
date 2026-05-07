# 🔥 Terracotta Forge - Design Concept

**Warm Industrial Brutalism for NexusCode**

## 🎨 Design Philosophy

The Terracotta Forge concept brings warmth to brutalism through:
- **Sharp, uncompromising edges** - No rounded corners, pure geometric precision
- **Terracotta warmth** - Clay-fired orange that feels inviting yet powerful
- **Industrial shadows** - Harsh, offset shadows (no blur) for depth
- **Molten interactions** - Elements "heat up" on hover with glowing effects

## 🎯 Color Palette

```css
--forge-black: #0a0a0a;           /* Pure Black Background */
--forge-charcoal: #1a1a1a;        /* Charcoal Surfaces */
--forge-terracotta: #c96442;      /* Primary Accent */
--forge-terracotta-light: #e07a54; /* Hover State */
--forge-terracotta-dark: #a84d2f;  /* Active State */
--forge-text-primary: #f5f5f5;    /* Off-white Text */
--forge-text-secondary: #9ca3af;  /* Cool Gray */
```

## 📝 Typography System

### 1. Headings - Space Grotesk (900 weight)
- **Usage**: Page titles, section headers, logo
- **Style**: Bold, geometric, tech-forward
- **Transform**: UPPERCASE
- **Example**: `FORGE YOUR SKILLS`

### 2. Sub-headings - Inter (700 weight)
- **Usage**: Card titles, navigation, buttons
- **Style**: Clean, modern sans-serif
- **Transform**: Normal case
- **Example**: `Binary Tree Traversal`

### 3. Body/Code - JetBrains Mono (400-500 weight)
- **Usage**: Body text, code blocks, descriptions
- **Style**: Monospace, technical
- **Transform**: Normal case
- **Example**: `def two_sum(nums, target):`

## 🎬 Animated Background Layers

### 1. Grid Distortion
- Interactive grid that warps around mouse cursor
- Terracotta colored lines (#c96442)
- 150px distortion radius with 30px strength
- Creates magnetic, forge-like effect

### 2. Flowing Lava Waves
- SVG animated waves at bottom of viewport
- Terracotta gradient (dark to light)
- 10-second smooth undulation
- 20% opacity for subtlety

### 3. Ember Particles
- Floating particles rising like hot embers
- 4px glowing dots with terracotta color
- Random drift and timing (5-10s duration)
- Parallax effect with staggered animation

## 🧩 Key Components

### Brutalist Cards
```html
<div class="forge-card">
  <!-- Sharp edges, thick borders, harsh shadows -->
  <!-- Molten glow on hover -->
</div>
```

**Features:**
- 3-4px thick terracotta borders
- 6px offset shadow (no blur)
- Hover: Translates -4px, shadow increases to 10px
- Molten glow spreads from edges

### Hexagonal Difficulty Badges
```html
<div class="difficulty-badge-forge easy">E</div>
<div class="difficulty-badge-forge medium">M</div>
<div class="difficulty-badge-forge hard">H</div>
```

**Features:**
- Clip-path hexagon shape (forge stamp aesthetic)
- Color-coded: Green (Easy), Amber (Medium), Red (Hard)
- Glowing box-shadow effect
- 50x50px size

### Forge Glow Buttons
```html
<button class="btn-forge">Submit Solution</button>
```

**Features:**
- Uppercase text with letter-spacing
- Harsh offset shadow (4px 4px)
- Radial glow expands on hover
- Active state: Pressed down effect (translate 2px)

### Navigation with Sliding Underline
```html
<nav class="nav-forge">
  <a href="#" class="nav-forge-link active">Problems</a>
</nav>
```

**Features:**
- 3px terracotta underline
- Slides in from left on hover
- Active state persists
- Smooth 0.3s transition

### Ember-Lit Code Editor
```html
<pre class="code-forge">
  <span class="code-keyword">def</span>
  <span class="code-string">"hello"</span>
</pre>
```

**Syntax Colors:**
- Keywords: Terracotta (#c96442)
- Strings: Green (#4ade80)
- Numbers: Amber (#fbbf24)
- Comments: Gray (#9ca3af)

### Hammer Strike Animation
```html
<div class="hammer-icon success">
  <!-- SVG hammer icon -->
</div>
```

**Animation:**
- 0.6s duration
- Rotates -45° → 0° → 45° → 0°
- Translates up 10px at peaks
- Triggers on submission success

## 🚀 How to Preview

Open the preview file in your browser:

```bash
open design-experiments/terracotta-forge/preview.html
```

Or use a local server:

```bash
cd design-experiments/terracotta-forge
python3 -m http.server 8080
# Visit http://localhost:8080/preview.html
```

## 📦 Integration with Vue.js

### 1. Import Theme
```javascript
import '@/design-experiments/terracotta-forge/themes/forge-theme.less'
```

### 2. Set Theme Attribute
```javascript
document.documentElement.setAttribute('data-theme', 'terracotta-forge')
```

### 3. Use Components
```vue
<template>
  <div class="forge-card">
    <h2>Problem Title</h2>
    <div class="difficulty-badge-forge easy">E</div>
  </div>
</template>
```

## 🎯 Unique Selling Points

### vs LeetCode
- **Warmer**: Terracotta vs cold blue
- **Bolder**: Thick borders vs thin lines
- **More personality**: Industrial forge theme vs corporate

### vs HackerRank
- **Sharper**: Brutalist edges vs rounded corners
- **More distinctive**: Unique hexagonal badges
- **Better animations**: Interactive grid + particles

### vs Codeforces
- **Modern**: Contemporary design vs dated UI
- **Cohesive**: Unified theme vs scattered elements
- **Polished**: Professional shadows and effects

### vs CodeChef
- **Memorable**: Strong visual identity
- **Engaging**: Interactive background effects
- **Premium**: High-quality typography and spacing

## 🔧 Customization Options

### Adjust Terracotta Hue
```css
--forge-terracotta: hsl(15, 55%, 52%); /* Original */
--forge-terracotta: hsl(20, 55%, 52%); /* More orange */
--forge-terracotta: hsl(10, 55%, 52%); /* More red */
```

### Shadow Intensity
```css
--nexus-shadow-brutal: 6px 6px 0px rgba(201, 100, 66, 0.3); /* Subtle */
--nexus-shadow-brutal: 8px 8px 0px rgba(201, 100, 66, 0.5); /* Strong */
```

### Border Thickness
```css
--nexus-border-width: 3px; /* Standard */
--nexus-border-width: 4px; /* Thicker */
--nexus-border-width: 5px; /* Extra thick */
```

## 📊 Performance Notes

- **Grid Animation**: Uses Canvas API, ~60fps on modern hardware
- **Lava Waves**: SVG with CSS animation, very lightweight
- **Ember Particles**: DOM elements, limited to 20 concurrent
- **Total JS**: ~150 lines, no external dependencies

## ✅ Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (webkit prefixes included)
- Mobile: ⚠️ Reduced animations for performance

## 🎨 Design Tokens Export

For design tools (Figma, Sketch):

```json
{
  "colors": {
    "black": "#0a0a0a",
    "charcoal": "#1a1a1a",
    "terracotta": "#c96442",
    "terracotta-light": "#e07a54",
    "terracotta-dark": "#a84d2f",
    "text-primary": "#f5f5f5",
    "text-secondary": "#9ca3af"
  },
  "typography": {
    "heading": "Space Grotesk",
    "subheading": "Inter",
    "body": "JetBrains Mono"
  },
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px"
  }
}
```

## 🚦 Next Steps

1. **Review** the preview.html in browser
2. **Test** interactions (hover, click, mouse movement)
3. **Provide feedback** on what you like/dislike
4. **Request changes** to colors, animations, or components
5. **Approve** for integration into main codebase

---

**Created by**: Kiro AI Assistant
**Date**: 2026-05-07
**Status**: Experimental Concept
