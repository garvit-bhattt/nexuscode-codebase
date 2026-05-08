# Quick Start Guide - Professional Problem Pages
## Get the new design running in 5 minutes

---

## Step 1: Rebuild Frontend (2 minutes)

```bash
cd OnlineJudgeFE

# Rebuild DLL with legacy OpenSSL (if needed)
NODE_OPTIONS=--openssl-legacy-provider npm run build:dll

# Start dev server
npm run dev
```

Wait for "Compiled successfully" message.

---

## Step 2: Open Browser (1 minute)

Navigate to: `http://localhost:8080`

---

## Step 3: Test Problem Pages (2 minutes)

### Test DSA Problem
1. Click "Problems" in navigation
2. Click any algorithm problem
3. Verify new professional layout

### Test SQL Problem
1. Click "Problems" in navigation
2. Filter by "Databases" topic
3. Click any SQL problem
4. Verify schema tab and compact layout

### Test Contest Pages
1. Navigate to any active contest
2. Click a problem
3. Verify contest controls (timer, back button)

---

## What You Should See

### ✅ Professional Improvements

**Headers:**
- Compact 52px height (was 64px)
- Clean 12px padding (was 24px)
- Professional spacing

**Sidebar:**
- 52px width dock navigation
- Icon-only buttons
- Terracotta active indicator

**Buttons:**
- Submit: Terracotta, prominent, right-aligned
- Run: Outlined, left of Submit
- Reset: Icon only, compact
- Uniform 36px height

**Content:**
- 16px padding (was 24px)
- 20px section gaps (was 32px)
- Compact sample boxes
- Professional info cards

**Overall:**
- 150-200px more vertical space
- Less scrolling needed
- Cleaner, professional appearance
- Consistent Terracotta Forge aesthetic

---

## Troubleshooting

### Issue: Old styling still showing

**Solution 1: Clear browser cache**
```javascript
// In browser console:
localStorage.clear();
location.reload();
```

**Solution 2: Hard refresh**
- Windows/Linux: `Ctrl + Shift + R`
- Mac: `Cmd + Shift + R`

**Solution 3: Rebuild DLL**
```bash
cd OnlineJudgeFE
rm -rf node_modules/.cache
NODE_OPTIONS=--openssl-legacy-provider npm run build:dll
npm run dev
```

### Issue: Webpack compilation errors

**Solution: Use legacy OpenSSL**
```bash
export NODE_OPTIONS=--openssl-legacy-provider
npm run dev
```

### Issue: Theme not applying

**Check theme setting:**
```javascript
// In browser console:
console.log(localStorage.getItem('theme'));
// Should show: "terracotta-forge"

// If not, set it:
localStorage.setItem('theme', 'terracotta-forge');
location.reload();
```

---

## Quick CSS Reference

### Spacing Scale
```
4px   - Micro gaps
8px   - Small gaps
12px  - Medium gaps (default padding)
16px  - Large gaps (content padding)
20px  - Section spacing
24px  - Panel separation
32px  - Major layout gaps
```

### Component Heights
```
Dock: 52px width
Panel Header: 52px height
Editor Header: 48px height
Terminal Header: 44px height
Action Buttons: 36px height
Sample Box Header: 36px height
Submission Rows: 56px height
```

### Colors (Terracotta Forge)
```
Background: #0a0a0a (Pure Black)
Surface: #1a1a1a (Charcoal)
Primary: #c96442 (Terracotta)
Text Primary: #f5f5f5 (Off-white)
Text Secondary: #9ca3af (Cool gray)
```

---

## File Locations

### Documentation
```
design-experiments/terracotta-forge/
├── DESIGN_SYSTEM.md          (Complete design system)
├── PAGE_RESTRUCTURING.md     (Restructuring guide)
├── IMPLEMENTATION_SUMMARY.md (What we built)
└── QUICK_START.md           (This file)
```

### Styling
```
OnlineJudgeFE/src/styles/
├── theme.less                      (Main theme file)
├── themes/terracotta-forge.less    (Terracotta theme)
└── problem-pages-professional.less (Problem page styles)
```

### Components
```
OnlineJudgeFE/src/pages/oj/views/problem/
├── Problem.vue                      (DSA problems)
├── DatabaseProblemView.vue          (SQL problems)
├── ContestProblem.vue               (Contest DSA)
└── ContestDatabaseProblemView.vue   (Contest SQL)
```

---

## Making Adjustments

### Change Spacing
Edit: `problem-pages-professional.less`

```less
// Example: Increase content padding
.panel-content {
  padding: 20px; // was 16px
}
```

### Change Colors
Edit: `themes/terracotta-forge.less`

```less
// Example: Change terracotta shade
--nexus-primary: #d97552; // lighter terracotta
```

### Change Button Sizes
Edit: `problem-pages-professional.less`

```less
// Example: Larger buttons
.action-btn {
  height: 40px; // was 36px
  padding: 0 24px; // was 0 20px
}
```

---

## Testing Checklist

### Visual Tests
- [ ] Headers are compact (52px)
- [ ] Buttons are aligned properly
- [ ] Spacing is consistent
- [ ] Colors match Terracotta Forge
- [ ] Sidebar navigation works
- [ ] Sample boxes are compact
- [ ] Info cards display correctly

### Functional Tests
- [ ] Submit button works
- [ ] Run button works
- [ ] Reset button works
- [ ] Language selector works
- [ ] Tab navigation works
- [ ] Resizer works
- [ ] Scrolling is smooth
- [ ] Hover effects work

### Responsive Tests
- [ ] Desktop (1920px) looks good
- [ ] Laptop (1366px) looks good
- [ ] Tablet (768px) shows warning
- [ ] Mobile (<768px) shows warning

---

## Need Help?

### Documentation
1. Read `DESIGN_SYSTEM.md` for complete design specs
2. Read `PAGE_RESTRUCTURING.md` for layout details
3. Read `IMPLEMENTATION_SUMMARY.md` for what we built

### Common Issues
- **Styling not applying**: Clear cache, hard refresh
- **Webpack errors**: Use `NODE_OPTIONS=--openssl-legacy-provider`
- **Theme not active**: Check localStorage, set to 'terracotta-forge'

### Making Changes
1. Edit the appropriate `.less` file
2. Save (webpack will auto-reload)
3. Refresh browser to see changes
4. Test thoroughly before committing

---

## Success! 🎉

If you see:
- ✅ Compact, professional headers
- ✅ Clean spacing throughout
- ✅ Terracotta accent colors
- ✅ Proper button placement
- ✅ Smooth animations

**You're all set!** The professional problem pages are working correctly.

---

**Pro Tip:** Keep the browser console open to catch any errors early.

```javascript
// Check if theme is loaded
console.log(document.documentElement.getAttribute('data-theme'));
// Should output: "terracotta-forge"
```
