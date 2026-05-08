# NexusCode Page Restructuring Guide
## Terracotta Forge Design System Implementation

**Version:** 1.0  
**Last Updated:** May 8, 2026  
**Author:** NexusCode Design Team

---

## Table of Contents

1. [Overview](#overview)
2. [Current State Analysis](#current-state-analysis)
3. [Design Principles](#design-principles)
4. [Page Type Specifications](#page-type-specifications)
5. [Component Placement Guidelines](#component-placement-guidelines)
6. [Spacing & Padding System](#spacing--padding-system)
7. [Button Hierarchy & Placement](#button-hierarchy--placement)
8. [Responsive Considerations](#responsive-considerations)
9. [Before/After Comparisons](#beforeafter-comparisons)
10. [Implementation Roadmap](#implementation-roadmap)

---

## Overview

This document provides comprehensive guidelines for restructuring the four main problem page types in NexusCode:

1. **DSA Problem Page** - Algorithm and data structure problems
2. **SQL Problem Page** - Database query problems
3. **Contest DSA Page** - Contest-mode algorithm problems
4. **Contest SQL Page** - Contest-mode database problems

### Goals

- **Reduce Visual Clutter**: Remove unnecessary padding and whitespace
- **Improve Button Placement**: Position action buttons logically and consistently
- **Enhance Professional Appearance**: Apply Terracotta Forge design system
- **Maintain Consistency**: Similar structure across all page types with appropriate variations
- **Optimize Workflow**: Streamline the problem-solving experience

---

## Current State Analysis

### Existing Architecture

All problem pages follow a **split-panel layout** with:

- **Left Panel (Problem Intel)**: Problem description, information, editorial, discussions, submissions
- **Right Panel (Workspace)**: Code editor and terminal/results
- **Nexus Dock**: Vertical navigation sidebar (52px width)
- **Resizable Divider**: Allows users to adjust panel widths

### Current Pain Points

#### 1. **Cluttered Layout & Unprofessional Appearance**
- Unnecessary gaps throughout the interface
- Inconsistent spacing between components
- Layout doesn't convey premium, professional feel
- Overall "bad vibes" from visual inconsistency

#### 2. **Excessive Padding**
- Panel headers have 24px padding (too much)
- Content sections have inconsistent spacing
- Terminal/result areas have unnecessary margins
- Overall feeling of "wasted space"

#### 3. **Button Placement Issues**
- Action buttons (Run, Submit) sometimes hidden or hard to reach
- Reset button placement inconsistent
- Language selector takes too much space
- Settings/options buttons scattered

#### 4. **Inconsistent Spacing**
- Problem description sections have varying gaps
- Sample input/output boxes have different padding
- Info cards have uneven margins
- Submission rows have inconsistent heights

#### 5. **Visual Hierarchy Problems**
- Difficulty badges sometimes too prominent
- Contest timer missing (needs to be added)
- Status indicators compete for attention
- Sidebar navigation not professional enough

---

## Design Principles

### 1. **Compact Efficiency**
- Reduce padding to 12-16px for headers
- Use 8-12px for content sections
- Minimize whitespace without sacrificing readability
- Maximize usable screen real estate

### 2. **Logical Flow**
- Top-to-bottom reading pattern
- Left-to-right action progression
- Primary actions always visible
- Secondary actions accessible but not intrusive

### 3. **Consistent Structure**
- Same layout patterns across page types
- Predictable button positions
- Uniform spacing system
- Coherent visual language

### 4. **Terracotta Forge Integration**
- Pure black backgrounds (#0a0a0a)
- Terracotta accents (#c96442)
- Thick 3px borders
- Harsh shadows (6px 6px, no blur)
- Space Grotesk typography

---

## Page Type Specifications

### 1. DSA Problem Page

**File:** `OnlineJudgeFE/src/pages/oj/views/problem/Problem.vue`

#### Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│ [Dock] │ [Left Panel: Problem Intel] │ [Right: Workspace] │
│  52px  │         45% (resizable)      │    55% (resizable) │
└─────────────────────────────────────────────────────────────┘
```

#### Left Panel Components

**Panel Header** (Compact)
- Height: 56px (reduced from 64px)
- Padding: 12px 16px (reduced from 24px)
- Elements:
  - Panel title (left)
  - Difficulty badge (right)
  - Contest controls (if applicable, right)

**Panel Content** (Optimized)
- Padding: 16px (reduced from 24px)
- Section spacing: 20px between sections (reduced from 32px)

**Tabs:**
1. **Description Tab**
   - Problem title: 28px font, 900 weight, Space Grotesk
   - Section headings: 18px font, 700 weight, with flame icons
   - Content: 15px font, Inter, line-height 1.6
   - Sample boxes: 12px padding, terracotta border
   - Spacing between sections: 20px

2. **Info Tab**
   - Info grid: 2 columns, 12px gap
   - Info cards: 12px padding, compact layout
   - Stats chart: Full width, 16px top margin
   - Tags: 8px gap, compact pills

3. **Editorial Tab**
   - Loading state: Centered spinner
   - Content: Same markdown styling as description
   - Unlock button: Centered, terracotta accent

4. **Submissions Tab**
   - Inner tabs: 40px height, compact
   - Submission rows: 56px height (reduced from 64px)
   - Table: Compact row height, 8px padding

5. **Discussion Tab**
   - Embedded component with consistent padding

#### Right Panel Components

**Editor Stage**

**Stage Header** (Streamlined)
- Height: 52px (reduced from 60px)
- Padding: 8px 16px (reduced from 12px 20px)
- Layout:
  ```
  [Language Selector] ────────── [Auto-save] [Reset] [Run] [Submit]
  ```
- Language selector: Compact dropdown, 32px height
- Auto-save indicator: 80px width, subtle
- Reset button: Icon only, 32px × 32px
- Run button: Secondary style, 100px width
- Submit button: Primary style, 110px width
- Gap between buttons: 8px

**Editor Wrapper**
- No padding (full bleed)
- Monaco editor fills available space
- Line numbers: Visible
- Minimap: Optional (user preference)

**Result Stage**

**Stage Header** (Compact)
- Height: 48px (reduced from 56px)
- Padding: 8px 16px
- Layout:
  ```
  [Console Tab] [Testcase Tab] ────────── [Clear Icon]
  ```
- Tab height: 32px
- Tab padding: 8px 16px
- Active tab: Terracotta underline (3px)

**Status Indicator Bar** (When active)
- Height: 36px (reduced from 44px)
- Padding: 8px 16px
- Background: Contextual (submitting/running/accepted/error)
- Content: Icon + Status text + Metrics

**Terminal Content**
- Padding: 12px (reduced from 16px)
- Console logs: 8px gap between entries
- Testcase input: Compact textarea, 12px padding
- Empty state: Centered, minimal padding

---

### 2. SQL Problem Page

**File:** `OnlineJudgeFE/src/pages/oj/views/problem/DatabaseProblemView.vue`

#### Layout Structure

Same as DSA Problem Page with SQL-specific adaptations.

#### Left Panel Differences

**Additional Tab: Schema**
- Table definitions: Compact cards
- Table header: 40px height, terracotta accent
- Column list: 32px row height
- Padding: 12px throughout

#### Right Panel Differences

**Editor Stage**
- Language label: "SQL Query" with database icon
- No language selector (SQL only)
- Same button layout as DSA page

**Result Stage**
- Result table: Compact styling
  - Header: 36px height, bold
  - Rows: 32px height
  - Cell padding: 8px 12px
  - Border: 1px solid rgba(255,255,255,0.1)
- Error messages: Red background, 12px padding
- Empty state: Database icon, minimal text

---

### Contest Pages

**Key Requirements:**
- Contest pages must have restrictions to prevent cheating
- Editorial and Discussion tabs only visible after contest ends
- Timer/countdown must be prominently displayed
- No leaderboard visible while solving (prevents distraction)

**New Feature: Timer System**
Contest pages need a professional timer component with:
1. **Start Timer Button** - Manual countdown start
2. **Preset Timers** - Quick selection (30min, 1hr, 2hr, 3hr)
3. **Clock Display** - Always visible in header
4. **Warning States** - Visual alerts when time running low

**Timer Specifications:**
```
Position: Right section of panel header
Display: HH:MM:SS format
Size: 100px width, 36px height
States:
  - Normal: White text
  - Warning (<10min): Orange/terracotta text
  - Critical (<5min): Red text, pulsing animation
Controls:
  - Start/Pause button
  - Reset button
  - Preset dropdown (30m, 1h, 2h, 3h)
```

#### Left Panel Additions

**Panel Header Contest Controls**
- Back to Lobby button: Icon only, 32px × 32px
- Contest timer: Compact display, 100px width
- Practice mode badge: Conditional, 120px width
- Layout:
  ```
  [Panel Title] ─── [Difficulty] [Back] [Timer] [Practice Badge]
  ```

**Conditional Features**
- Editorial: Only visible after contest ends
- Discussion: Only visible after contest ends
- Submissions: Always visible (filtered by contest)

#### Right Panel Additions

**Practice Mode Recovery Bar** (When contest ended)
- Height: 44px
- Padding: 12px 16px
- Background: Info blue
- Content: Icon + Message + "Solve for Practice" button
- Position: Above status indicator bar

---

### 4. Contest SQL Page

**File:** `OnlineJudgeFE/src/pages/oj/views/problem/ContestDatabaseProblemView.vue`

#### Layout Structure

Combines SQL Problem Page layout with Contest DSA Page contest features.

#### Unique Characteristics

- Schema tab always available
- Contest controls in header
- Practice mode support
- Same result table styling as SQL Problem Page

---

## Component Placement Guidelines

### Header Components

#### Priority Order (Left to Right)
1. **Panel Title** (Left-aligned)
2. **Difficulty Badge** (Right section, first)
3. **Contest Timer** (Right section, second, if applicable)
4. **Practice Badge** (Right section, third, if applicable)
5. **Back Button** (Right section, fourth, if applicable)

#### Spacing
- Between title and badges: `flex-grow: 1` (auto-fill)
- Between right-section items: 8px gap
- Header padding: 12px 16px

### Action Buttons

#### Primary Actions (Always Visible)
- **Run Code**: Secondary button, left of Submit
- **Submit Code**: Primary button, rightmost position
- **Reset Code**: Icon button, left of Run

#### Button Specifications
```css
.action-btn {
  height: 36px;
  padding: 0 20px;
  border: 3px solid;
  border-radius: 0;
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s;
}

.action-btn.submit {
  background: #c96442;
  border-color: #c96442;
  color: #0a0a0a;
  box-shadow: 6px 6px 0 rgba(201, 100, 66, 0.3);
}

.action-btn.run {
  background: transparent;
  border-color: rgba(255, 255, 255, 0.2);
  color: #e4e4e7;
}

.icon-btn {
  width: 36px;
  height: 36px;
  padding: 0;
  border: 2px solid rgba(255, 255, 255, 0.15);
  background: transparent;
}
```

### Navigation Elements

#### Nexus Dock
- Width: 52px (fixed)
- Item size: 40px × 40px
- Item spacing: 12px vertical gap
- Active indicator: Terracotta left border (4px)

#### Tab Navigation
- Tab height: 40px
- Tab padding: 8px 16px
- Active underline: 3px terracotta
- Inactive opacity: 0.6

---

## Spacing & Padding System

### Base Unit: 4px

All spacing follows a 4px grid system for consistency.

### Spacing Scale

```
4px   - Micro (icon gaps, tight elements)
8px   - Small (button gaps, tag spacing)
12px  - Medium (card padding, section gaps)
16px  - Large (panel padding, content margins)
20px  - XLarge (major section spacing)
24px  - XXLarge (panel separation)
32px  - Huge (major layout gaps)
```

### Component-Specific Spacing

#### Panel Headers
- Padding: 12px 16px
- Height: 52-56px
- Bottom border: 1px solid rgba(255,255,255,0.08)

#### Content Sections
- Padding: 16px
- Section gap: 20px
- Subsection gap: 12px

#### Cards & Boxes
- Padding: 12px
- Gap between cards: 12px
- Border: 3px solid

#### Buttons
- Padding: 0 20px (horizontal)
- Height: 36px
- Gap between buttons: 8px

#### Tables & Lists
- Row height: 32-40px
- Cell padding: 8px 12px
- Row gap: 4px

---

## Button Hierarchy & Placement

### Primary Actions

**Submit Button**
- **Position**: Rightmost in action bar
- **Style**: Terracotta background, black text
- **Size**: 110px × 36px
- **States**:
  - Default: Solid terracotta with shadow
  - Hover: Lighter terracotta, shadow expands
  - Disabled: 50% opacity, no shadow
  - Loading: Spinner icon, "Submitting..." text

**Run Button**
- **Position**: Left of Submit button
- **Style**: Transparent with border
- **Size**: 100px × 36px
- **States**:
  - Default: Border only
  - Hover: Subtle background fill
  - Disabled: 50% opacity
  - Loading: Spinner icon, "Running..." text

### Secondary Actions

**Reset Button**
- **Position**: Left of Run button
- **Style**: Icon only, circular
- **Size**: 36px × 36px
- **Icon**: Circular arrows (reset symbol)
- **Tooltip**: "Reset Code"

**Language Selector**
- **Position**: Left side of editor header
- **Style**: Dropdown with icon
- **Width**: Auto (min 120px, max 200px)
- **Height**: 32px

**Auto-save Indicator**
- **Position**: Between language selector and action buttons
- **Style**: Subtle text with icon
- **Width**: 80px
- **States**:
  - Saved: Checkmark icon, green tint
  - Saving: Spinner icon, neutral

### Tertiary Actions

**Clear Terminal**
- **Position**: Right side of terminal header
- **Style**: Icon only, small
- **Size**: 28px × 28px
- **Icon**: Trash can

**Copy Buttons**
- **Position**: Top-right of code blocks
- **Style**: Icon + text, small
- **Size**: Auto × 28px
- **Text**: "Copy"

**Back to Lobby** (Contest only)
- **Position**: Right section of panel header
- **Style**: Icon only, arrow left
- **Size**: 32px × 32px
- **Tooltip**: "Back to Lobby"

---

## Responsive Considerations

### Breakpoints

```css
/* Desktop (default) */
@media (min-width: 1200px) {
  /* Full layout as specified */
}

/* Tablet */
@media (max-width: 1199px) and (min-width: 768px) {
  .nexus-dock { width: 48px; }
  .panel-header { padding: 10px 12px; }
  .action-btn { padding: 0 16px; font-size: 13px; }
}

/* Mobile (Warning Overlay) */
@media (max-width: 767px) {
  /* Show mobile warning overlay */
  /* Hide main content */
}
```

### Tablet Optimizations

- Reduce dock width to 48px
- Reduce header padding to 10px 12px
- Reduce button padding to 0 16px
- Reduce font sizes by 1-2px
- Maintain same layout structure

### Mobile Strategy

- Display warning overlay: "Desktop Experience Required"
- Provide link back to problem list
- Explain that coding environment needs larger screen
- No attempt to make split-panel work on mobile

---

## Before/After Comparisons

### DSA Problem Page Header

**Before:**
```
Height: 64px
Padding: 24px
Elements: Spread out, lots of whitespace
Difficulty badge: Large, prominent
```

**After:**
```
Height: 56px
Padding: 12px 16px
Elements: Compact, efficient spacing
Difficulty badge: Compact, right-aligned
```

**Space Saved:** 8px height + 24px padding = 32px vertical space

### Editor Action Bar

**Before:**
```
Height: 60px
Padding: 12px 20px
Buttons: Inconsistent sizes
Language selector: Too wide
```

**After:**
```
Height: 52px
Padding: 8px 16px
Buttons: Uniform 36px height
Language selector: Compact dropdown
```

**Space Saved:** 8px height + 16px padding = 24px vertical space

### Terminal/Result Area

**Before:**
```
Header: 56px
Content padding: 16px
Row heights: 64px
Lots of empty space
```

**After:**
```
Header: 48px
Content padding: 12px
Row heights: 56px
Compact, efficient
```

**Space Saved:** 8px header + 8px padding + 8px per row

### Sample Input/Output Boxes

**Before:**
```
Padding: 16px
Gap between boxes: 16px
Header: 44px
```

**After:**
```
Padding: 12px
Gap between boxes: 12px
Header: 36px
```

**Space Saved:** 8px padding + 4px gap + 8px header = 20px per sample

### Overall Page Space Savings

**Estimated Total Vertical Space Saved:** 150-200px

This allows users to see more content without scrolling, improving the problem-solving experience significantly.

---

## Implementation Roadmap

### Phase 1: Core Layout Adjustments (Week 1)

**Tasks:**
1. Update panel header heights and padding across all 4 page types
2. Reduce content section padding from 24px to 16px
3. Adjust section spacing from 32px to 20px
4. Update button heights to uniform 36px
5. Implement compact action bar layout

**Files to Modify:**
- `Problem.vue` (DSA)
- `DatabaseProblemView.vue` (SQL)
- `ContestProblem.vue` (Contest DSA)
- `ContestDatabaseProblemView.vue` (Contest SQL)

**CSS Changes:**
```less
// Panel headers
.panel-header {
  height: 56px; // was 64px
  padding: 12px 16px; // was 24px
}

// Content sections
.panel-content {
  padding: 16px; // was 24px
}

.content-section {
  margin-bottom: 20px; // was 32px
}

// Action buttons
.action-btn {
  height: 36px; // was variable
  padding: 0 20px; // was variable
}

// Editor header
.stage-header {
  height: 52px; // was 60px
  padding: 8px 16px; // was 12px 20px
}

// Terminal header
.result-stage .stage-header {
  height: 48px; // was 56px
  padding: 8px 16px; // was 12px 20px
}
```

### Phase 2: Button Reorganization (Week 1-2)

**Tasks:**
1. Standardize button placement across all pages
2. Implement consistent button styling
3. Add reset button to all editor headers
4. Optimize language selector width
5. Position auto-save indicator consistently

**Button Layout Template:**
```vue
<div class="stage-actions">
  <div class="auto-save-indicator" :class="{ syncing: syncing }">
    <Icon :type="syncing ? 'ios-loading' : 'md-checkmark-circle-outline'" />
    <span>{{ syncing ? 'Saving...' : 'Saved' }}</span>
  </div>
  <button class="icon-btn nexus-reset-btn" @click="onResetToTemplate" title="Reset Code">
    <svg><!-- Reset icon --></svg>
  </button>
  <button class="action-btn run" @click="runCode" :disabled="submitting || runningCode">
    <Icon type="ios-play" /> Run Code
  </button>
  <button class="action-btn submit" @click="submitCode" :disabled="submitting || runningCode">
    <Icon type="ios-cloud-upload" /> Submit
  </button>
</div>
```

### Phase 3: Component Refinement (Week 2)

**Tasks:**
1. Reduce sample box padding and heights
2. Compact info card grid spacing
3. Optimize submission row heights
4. Reduce terminal log entry spacing
5. Compact tab navigation heights

**Component Updates:**
```less
// Sample boxes
.sample-box {
  padding: 12px; // was 16px
  header {
    height: 36px; // was 44px
  }
}

// Info cards
.nexus-info-grid {
  gap: 12px; // was 16px
  .info-card {
    padding: 12px; // was 16px
  }
}

// Submission rows
.submission-row {
  height: 56px; // was 64px
  padding: 8px 12px; // was 12px 16px
}

// Terminal logs
.log-entry {
  margin-bottom: 8px; // was 12px
}

// Tab navigation
.inner-tabs .inner-tab {
  height: 40px; // was 48px
  padding: 8px 16px; // was 12px 20px
}
```

### Phase 4: Contest-Specific Features (Week 2-3)

**Tasks:**
1. Implement compact contest controls layout
2. Add practice mode recovery bar
3. Optimize contest timer display
4. Add back-to-lobby button
5. Conditional editorial/discussion visibility

**Contest Header Template:**
```vue
<div class="header-right">
  <div class="difficulty-badge" :class="problem.difficulty.toLowerCase()">
    {{ problem.difficulty }}
  </div>
  <div class="contest-mini-controls">
    <Tooltip content="Back to Lobby">
      <button class="icon-nav-btn" @click="handleViewOverview">
        <svg><!-- Arrow left icon --></svg>
      </button>
    </Tooltip>
    <div class="contest-mini-timer" :class="{ 'warning': contestStatus === 1 }">
      <Icon type="ios-time-outline" />
      <span>{{ countdown }}</span>
    </div>
    <div v-if="contestEnded && isPracticeMode" class="practice-mode-badge">
      <Icon type="ios-flask" />
      <span>Practice Mode</span>
    </div>
  </div>
</div>
```

### Phase 5: SQL-Specific Optimizations (Week 3)

**Tasks:**
1. Compact schema tab table definitions
2. Optimize result table styling
3. Reduce query editor header height
4. Compact error message display
5. Optimize empty state layouts

**SQL Components:**
```less
// Schema tables
.table-definition {
  margin-bottom: 16px; // was 24px
  .table-header {
    height: 40px; // was 48px
    padding: 8px 12px; // was 12px 16px
  }
  .column-item {
    height: 32px; // was 40px
    padding: 6px 12px; // was 8px 16px
  }
}

// Result table
.result-table {
  thead th {
    height: 36px; // was 44px
    padding: 8px 12px; // was 12px 16px
  }
  tbody td {
    height: 32px; // was 40px
    padding: 8px 12px; // was 12px 16px
  }
}
```

### Phase 6: Testing & Refinement (Week 3-4)

**Tasks:**
1. Cross-browser testing (Chrome, Firefox, Safari, Edge)
2. Responsive testing (desktop, tablet)
3. User acceptance testing
4. Performance optimization
5. Accessibility audit
6. Final adjustments based on feedback

**Testing Checklist:**
- [ ] All buttons accessible and functional
- [ ] Spacing consistent across all page types
- [ ] No layout breaks at different resolutions
- [ ] Keyboard navigation works properly
- [ ] Screen reader compatibility
- [ ] No visual regressions
- [ ] Performance metrics acceptable
- [ ] User feedback incorporated

### Phase 7: Documentation & Rollout (Week 4)

**Tasks:**
1. Update component documentation
2. Create developer guidelines
3. Record demo videos
4. Prepare release notes
5. Deploy to staging
6. Monitor for issues
7. Deploy to production

---

## Implementation Guidelines

### CSS Best Practices

**Use CSS Variables**
```less
:root {
  --header-height-compact: 56px;
  --header-padding-compact: 12px 16px;
  --content-padding: 16px;
  --section-gap: 20px;
  --button-height: 36px;
  --button-gap: 8px;
}
```

**Maintain Consistency**
```less
// Good: Consistent spacing
.panel-header { padding: var(--header-padding-compact); }
.stage-header { padding: var(--header-padding-compact); }

// Bad: Inconsistent spacing
.panel-header { padding: 12px 16px; }
.stage-header { padding: 10px 14px; }
```

**Use Flexbox for Layouts**
```less
.stage-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .auto-save-indicator {
    margin-right: auto; // Push buttons to right
  }
}
```

### Vue Component Structure

**Consistent Props**
```javascript
props: {
  problem: { type: Object, required: true },
  contestId: { type: String, default: '' }
}
```

**Reusable Computed Properties**
```javascript
computed: {
  headerHeight() {
    return this.isCompact ? '56px' : '64px';
  },
  contentPadding() {
    return this.isCompact ? '16px' : '24px';
  }
}
```

### Accessibility Considerations

**Keyboard Navigation**
- All buttons must be keyboard accessible
- Tab order must be logical
- Focus indicators must be visible

**Screen Readers**
- Use semantic HTML elements
- Add ARIA labels where needed
- Ensure proper heading hierarchy

**Color Contrast**
- Maintain WCAG AA compliance
- Test with color blindness simulators
- Ensure sufficient contrast ratios

---

## Success Metrics

### Quantitative Metrics

1. **Vertical Space Saved**: 150-200px per page
2. **Button Click Distance**: Reduced by 30%
3. **Page Load Time**: No regression
4. **Scroll Depth**: Reduced by 20%

### Qualitative Metrics

1. **User Satisfaction**: Survey feedback
2. **Professional Appearance**: Design review
3. **Consistency Score**: Cross-page comparison
4. **Accessibility Score**: Lighthouse audit

### Performance Targets

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3.0s
- **Cumulative Layout Shift**: < 0.1
- **Largest Contentful Paint**: < 2.5s

---

## Maintenance & Updates

### Regular Reviews

- **Monthly**: Check for spacing inconsistencies
- **Quarterly**: Review user feedback and analytics
- **Annually**: Major design system updates

### Version Control

- Document all changes in CHANGELOG.md
- Use semantic versioning for design system
- Maintain backward compatibility when possible

### Feedback Loop

- Collect user feedback through surveys
- Monitor support tickets for UI issues
- Track analytics for button usage
- Conduct periodic usability testing

---

## Conclusion

This page restructuring guide provides a comprehensive blueprint for optimizing the NexusCode problem pages. By following these guidelines, we will:

- **Reduce visual clutter** through compact, efficient spacing
- **Improve button placement** with logical, consistent positioning
- **Enhance professional appearance** with Terracotta Forge design system
- **Maintain consistency** across all page types
- **Optimize workflow** for better problem-solving experience

The implementation roadmap ensures a systematic, phased approach that minimizes risk and allows for iterative improvements based on testing and feedback.

---

**Document Version:** 1.0  
**Next Review Date:** June 8, 2026  
**Maintained By:** NexusCode Design Team
