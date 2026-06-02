# 🎨 NexusCode EF-Inspired Design System

**Theme Name:** "Venture Bold"  
**Inspired By:** Entrepreneur First (joinef.com)  
**Design Philosophy:** Bold, Premium, Ambitious  
**Version:** 1.0  
**Date:** May 14, 2026

---

## 🎯 **Design Principles**

### **1. Bold & Confident**
- Large typography that commands attention
- High contrast for clarity
- Generous whitespace for breathing room

### **2. Premium & Professional**
- Clean, minimal aesthetic
- Sophisticated color palette
- Enterprise-grade polish

### **3. Action-Oriented**
- Clear CTAs that drive conversion
- Purposeful animations
- Frictionless user flows

---

## 🎨 **Color Palette**

### **Primary Colors**

```css
/* Deep Navy - Primary Brand Color */
--ef-navy-900: #0A1628;
--ef-navy-800: #0F1F3A;
--ef-navy-700: #1A2F4D;
--ef-navy-600: #2A4365;
--ef-navy-500: #3A5A7F;

/* Electric Blue - Accent & CTAs */
--ef-blue-600: #0066FF;
--ef-blue-500: #1A75FF;
--ef-blue-400: #3D8BFF;
--ef-blue-300: #66A3FF;
--ef-blue-200: #99C2FF;

/* Vibrant Orange - Secondary Accent */
--ef-orange-600: #FF6B35;
--ef-orange-500: #FF7F50;
--ef-orange-400: #FF9970;
--ef-orange-300: #FFB399;
```

### **Neutral Colors**

```css
/* Grays for Text & Backgrounds */
--ef-gray-900: #111827;  /* Headings */
--ef-gray-800: #1F2937;  /* Body text */
--ef-gray-700: #374151;  /* Secondary text */
--ef-gray-600: #4B5563;  /* Muted text */
--ef-gray-500: #6B7280;  /* Disabled text */
--ef-gray-400: #9CA3AF;  /* Borders */
--ef-gray-300: #D1D5DB;  /* Dividers */
--ef-gray-200: #E5E7EB;  /* Backgrounds */
--ef-gray-100: #F3F4F6;  /* Light backgrounds */
--ef-gray-50: #F9FAFB;   /* Subtle backgrounds */

/* Pure */
--ef-white: #FFFFFF;
--ef-black: #000000;
```

### **Semantic Colors**

```css
/* Success */
--ef-success-600: #059669;
--ef-success-500: #10B981;
--ef-success-400: #34D399;
--ef-success-100: #D1FAE5;

/* Warning */
--ef-warning-600: #D97706;
--ef-warning-500: #F59E0B;
--ef-warning-400: #FBBF24;
--ef-warning-100: #FEF3C7;

/* Error */
--ef-error-600: #DC2626;
--ef-error-500: #EF4444;
--ef-error-400: #F87171;
--ef-error-100: #FEE2E2;

/* Info */
--ef-info-600: #2563EB;
--ef-info-500: #3B82F6;
--ef-info-400: #60A5FA;
--ef-info-100: #DBEAFE;
```

---

## 📝 **Typography**

### **Font Families**

```css
/* Primary Font - Headings & Display */
--ef-font-display: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Secondary Font - Body Text */
--ef-font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Monospace - Code */
--ef-font-mono: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
```

### **Font Sizes**

```css
/* Display - Hero Sections */
--ef-text-9xl: 8rem;      /* 128px */
--ef-text-8xl: 6rem;      /* 96px */
--ef-text-7xl: 4.5rem;    /* 72px */
--ef-text-6xl: 3.75rem;   /* 60px */

/* Headings */
--ef-text-5xl: 3rem;      /* 48px - H1 */
--ef-text-4xl: 2.25rem;   /* 36px - H2 */
--ef-text-3xl: 1.875rem;  /* 30px - H3 */
--ef-text-2xl: 1.5rem;    /* 24px - H4 */
--ef-text-xl: 1.25rem;    /* 20px - H5 */
--ef-text-lg: 1.125rem;   /* 18px - H6 */

/* Body */
--ef-text-base: 1rem;     /* 16px - Body */
--ef-text-sm: 0.875rem;   /* 14px - Small */
--ef-text-xs: 0.75rem;    /* 12px - Tiny */
```

### **Font Weights**

```css
--ef-font-thin: 100;
--ef-font-extralight: 200;
--ef-font-light: 300;
--ef-font-normal: 400;
--ef-font-medium: 500;
--ef-font-semibold: 600;
--ef-font-bold: 700;
--ef-font-extrabold: 800;
--ef-font-black: 900;
```

### **Line Heights**

```css
--ef-leading-none: 1;
--ef-leading-tight: 1.25;
--ef-leading-snug: 1.375;
--ef-leading-normal: 1.5;
--ef-leading-relaxed: 1.625;
--ef-leading-loose: 2;
```

### **Letter Spacing**

```css
--ef-tracking-tighter: -0.05em;
--ef-tracking-tight: -0.025em;
--ef-tracking-normal: 0;
--ef-tracking-wide: 0.025em;
--ef-tracking-wider: 0.05em;
--ef-tracking-widest: 0.1em;
```

---

## 🔲 **Spacing System**

```css
/* Base unit: 4px */
--ef-space-0: 0;
--ef-space-1: 0.25rem;   /* 4px */
--ef-space-2: 0.5rem;    /* 8px */
--ef-space-3: 0.75rem;   /* 12px */
--ef-space-4: 1rem;      /* 16px */
--ef-space-5: 1.25rem;   /* 20px */
--ef-space-6: 1.5rem;    /* 24px */
--ef-space-8: 2rem;      /* 32px */
--ef-space-10: 2.5rem;   /* 40px */
--ef-space-12: 3rem;     /* 48px */
--ef-space-16: 4rem;     /* 64px */
--ef-space-20: 5rem;     /* 80px */
--ef-space-24: 6rem;     /* 96px */
--ef-space-32: 8rem;     /* 128px */
--ef-space-40: 10rem;    /* 160px */
--ef-space-48: 12rem;    /* 192px */
--ef-space-56: 14rem;    /* 224px */
--ef-space-64: 16rem;    /* 256px */
```

---

## 🎭 **Shadows & Elevation**

```css
/* Shadows */
--ef-shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--ef-shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
--ef-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--ef-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
--ef-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
--ef-shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
--ef-shadow-inner: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);

/* Glow Effects */
--ef-glow-blue: 0 0 20px rgba(0, 102, 255, 0.3);
--ef-glow-orange: 0 0 20px rgba(255, 107, 53, 0.3);
```

---

## 🔘 **Border Radius**

```css
--ef-radius-none: 0;
--ef-radius-sm: 0.125rem;   /* 2px */
--ef-radius-base: 0.25rem;  /* 4px */
--ef-radius-md: 0.375rem;   /* 6px */
--ef-radius-lg: 0.5rem;     /* 8px */
--ef-radius-xl: 0.75rem;    /* 12px */
--ef-radius-2xl: 1rem;      /* 16px */
--ef-radius-3xl: 1.5rem;    /* 24px */
--ef-radius-full: 9999px;   /* Pill shape */
```

---

## 🎬 **Animations & Transitions**

### **Timing Functions**

```css
--ef-ease-linear: linear;
--ef-ease-in: cubic-bezier(0.4, 0, 1, 1);
--ef-ease-out: cubic-bezier(0, 0, 0.2, 1);
--ef-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ef-ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### **Durations**

```css
--ef-duration-75: 75ms;
--ef-duration-100: 100ms;
--ef-duration-150: 150ms;
--ef-duration-200: 200ms;
--ef-duration-300: 300ms;
--ef-duration-500: 500ms;
--ef-duration-700: 700ms;
--ef-duration-1000: 1000ms;
```

### **Common Transitions**

```css
--ef-transition-all: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
--ef-transition-colors: color 200ms, background-color 200ms, border-color 200ms;
--ef-transition-opacity: opacity 200ms cubic-bezier(0.4, 0, 0.2, 1);
--ef-transition-transform: transform 200ms cubic-bezier(0.4, 0, 0.2, 1);
```

---

## 🧩 **Component Styles**

### **Buttons**

```css
/* Primary Button */
.btn-primary {
  background: var(--ef-blue-600);
  color: var(--ef-white);
  padding: var(--ef-space-3) var(--ef-space-6);
  border-radius: var(--ef-radius-lg);
  font-weight: var(--ef-font-semibold);
  font-size: var(--ef-text-base);
  transition: var(--ef-transition-all);
  box-shadow: var(--ef-shadow-md);
}

.btn-primary:hover {
  background: var(--ef-blue-500);
  transform: translateY(-2px);
  box-shadow: var(--ef-shadow-lg);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: var(--ef-shadow-sm);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: var(--ef-blue-600);
  border: 2px solid var(--ef-blue-600);
  padding: var(--ef-space-3) var(--ef-space-6);
  border-radius: var(--ef-radius-lg);
  font-weight: var(--ef-font-semibold);
  transition: var(--ef-transition-all);
}

.btn-secondary:hover {
  background: var(--ef-blue-600);
  color: var(--ef-white);
}

/* Ghost Button */
.btn-ghost {
  background: transparent;
  color: var(--ef-gray-700);
  padding: var(--ef-space-3) var(--ef-space-6);
  border-radius: var(--ef-radius-lg);
  font-weight: var(--ef-font-medium);
  transition: var(--ef-transition-colors);
}

.btn-ghost:hover {
  background: var(--ef-gray-100);
  color: var(--ef-gray-900);
}
```

### **Cards**

```css
.card {
  background: var(--ef-white);
  border-radius: var(--ef-radius-2xl);
  padding: var(--ef-space-8);
  box-shadow: var(--ef-shadow-lg);
  transition: var(--ef-transition-all);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ef-shadow-2xl);
}

.card-dark {
  background: var(--ef-navy-900);
  color: var(--ef-white);
}
```

### **Inputs**

```css
.input {
  background: var(--ef-white);
  border: 2px solid var(--ef-gray-300);
  border-radius: var(--ef-radius-lg);
  padding: var(--ef-space-3) var(--ef-space-4);
  font-size: var(--ef-text-base);
  color: var(--ef-gray-900);
  transition: var(--ef-transition-colors);
}

.input:focus {
  outline: none;
  border-color: var(--ef-blue-600);
  box-shadow: 0 0 0 3px rgba(0, 102, 255, 0.1);
}

.input::placeholder {
  color: var(--ef-gray-500);
}
```

### **Badges**

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: var(--ef-space-1) var(--ef-space-3);
  border-radius: var(--ef-radius-full);
  font-size: var(--ef-text-xs);
  font-weight: var(--ef-font-semibold);
  text-transform: uppercase;
  letter-spacing: var(--ef-tracking-wide);
}

.badge-primary {
  background: var(--ef-blue-100);
  color: var(--ef-blue-600);
}

.badge-success {
  background: var(--ef-success-100);
  color: var(--ef-success-600);
}

.badge-warning {
  background: var(--ef-warning-100);
  color: var(--ef-warning-600);
}

.badge-error {
  background: var(--ef-error-100);
  color: var(--ef-error-600);
}
```

---

## 📐 **Layout Grid**

```css
/* Container */
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 var(--ef-space-6);
}

@media (min-width: 640px) {
  .container { padding: 0 var(--ef-space-8); }
}

@media (min-width: 1024px) {
  .container { padding: 0 var(--ef-space-12); }
}

/* Grid System */
.grid {
  display: grid;
  gap: var(--ef-space-6);
}

.grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-cols-4 { grid-template-columns: repeat(4, 1fr); }
.grid-cols-12 { grid-template-columns: repeat(12, 1fr); }
```

---

## 🎨 **Usage Examples**

### **Hero Section**

```html
<section class="hero" style="
  background: linear-gradient(135deg, var(--ef-navy-900) 0%, var(--ef-navy-700) 100%);
  padding: var(--ef-space-32) 0;
  color: var(--ef-white);
">
  <div class="container">
    <h1 style="
      font-size: var(--ef-text-7xl);
      font-weight: var(--ef-font-bold);
      line-height: var(--ef-leading-tight);
      margin-bottom: var(--ef-space-6);
    ">
      Build the future of coding education
    </h1>
    <p style="
      font-size: var(--ef-text-xl);
      color: var(--ef-gray-300);
      max-width: 600px;
      margin-bottom: var(--ef-space-8);
    ">
      The only platform that combines AI-powered learning with enterprise-grade security.
    </p>
    <button class="btn-primary" style="
      font-size: var(--ef-text-lg);
      padding: var(--ef-space-4) var(--ef-space-8);
    ">
      Start Building
    </button>
  </div>
</section>
```

### **Feature Card**

```html
<div class="card" style="
  background: var(--ef-white);
  border-radius: var(--ef-radius-2xl);
  padding: var(--ef-space-8);
  box-shadow: var(--ef-shadow-lg);
">
  <div style="
    width: 48px;
    height: 48px;
    background: var(--ef-blue-100);
    border-radius: var(--ef-radius-xl);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: var(--ef-space-4);
  ">
    <svg width="24" height="24" fill="var(--ef-blue-600)">
      <!-- Icon -->
    </svg>
  </div>
  <h3 style="
    font-size: var(--ef-text-2xl);
    font-weight: var(--ef-font-bold);
    color: var(--ef-gray-900);
    margin-bottom: var(--ef-space-3);
  ">
    Neural Code Intelligence
  </h3>
  <p style="
    font-size: var(--ef-text-base);
    color: var(--ef-gray-600);
    line-height: var(--ef-leading-relaxed);
  ">
    AI that understands your code like a senior engineer, providing personalized feedback and optimization suggestions.
  </p>
</div>
```

---

## 🌓 **Dark Mode**

```css
/* Dark Mode Variables */
[data-theme="dark"] {
  --ef-bg-primary: var(--ef-navy-900);
  --ef-bg-secondary: var(--ef-navy-800);
  --ef-bg-tertiary: var(--ef-navy-700);
  
  --ef-text-primary: var(--ef-gray-50);
  --ef-text-secondary: var(--ef-gray-300);
  --ef-text-tertiary: var(--ef-gray-500);
  
  --ef-border-primary: var(--ef-gray-700);
  --ef-border-secondary: var(--ef-gray-800);
}
```

---

## 📱 **Responsive Breakpoints**

```css
/* Mobile First */
--ef-screen-sm: 640px;   /* Small devices */
--ef-screen-md: 768px;   /* Tablets */
--ef-screen-lg: 1024px;  /* Laptops */
--ef-screen-xl: 1280px;  /* Desktops */
--ef-screen-2xl: 1536px; /* Large screens */
```

---

## ✅ **Accessibility**

### **Color Contrast Ratios**
- **Text on Background:** Minimum 4.5:1 (WCAG AA)
- **Large Text:** Minimum 3:1
- **Interactive Elements:** Minimum 3:1

### **Focus States**
```css
*:focus-visible {
  outline: 2px solid var(--ef-blue-600);
  outline-offset: 2px;
}
```

### **Screen Reader Only**
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

---

**Document End**  
*For implementation questions: design@nexuscode.io*
