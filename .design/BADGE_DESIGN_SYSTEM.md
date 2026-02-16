# Universal Badge Design System

## 🎯 Default Badge Style

**ALL badges in the app use the OceanBadge component with PRIMARY neon cyan styling by default.**

### Standard Usage
```tsx
import { OceanBadge } from '@/components/ocean';

// Default - Neon cyan badge (PRIMARY variant)
<OceanBadge>Confirmed</OceanBadge>
<OceanBadge>Active</OceanBadge>
<OceanBadge>Fully Paid</OceanBadge>
```

**Result**: 
- Border: `border-primary/40` (neon cyan)
- Background: `bg-primary/10` (subtle cyan glow)
- Text: `text-primary` (bright cyan)
- Style: Rounded pill shape, clean and modern

---

## 🎨 Badge Variants

### 1. Primary (DEFAULT) ⭐
**Use for**: Status indicators, labels, tags, categories
```tsx
<OceanBadge>Confirmed</OceanBadge>
// or explicitly
<OceanBadge variant="primary">Confirmed</OceanBadge>
```
**Style**:
- `border-primary/40 bg-primary/10 text-primary`
- Neon cyan with subtle glow

### 2. Success
**Use for**: Completed states, positive indicators
```tsx
<OceanBadge variant="success">Completed</OceanBadge>
<OceanBadge variant="success">Paid</OceanBadge>
<OceanBadge variant="success">Verified</OceanBadge>
```
**Style**:
- `border-green-500/40 bg-green-500/10 text-green-400`
- Emerald green

### 3. Warning
**Use for**: Pending states, attention needed
```tsx
<OceanBadge variant="warning">Pending</OceanBadge>
<OceanBadge variant="warning">Expiring Soon</OceanBadge>
```
**Style**:
- `border-yellow-500/40 bg-yellow-500/10 text-yellow-400`
- Yellow/amber

### 4. Danger
**Use for**: Errors, critical states, cancellations
```tsx
<OceanBadge variant="danger">Cancelled</OceanBadge>
<OceanBadge variant="danger">Overdue</OceanBadge>
<OceanBadge variant="danger">Failed</OceanBadge>
```
**Style**:
- `border-red-500/40 bg-red-500/10 text-red-400`
- Red

### 5. Info
**Use for**: Informational states
```tsx
<OceanBadge variant="info">Draft</OceanBadge>
<OceanBadge variant="info">Reserved</OceanBadge>
```
**Style**:
- `border-blue-500/40 bg-blue-500/10 text-blue-400`
- Blue

### 6. Secondary
**Use for**: Less prominent labels, metadata
```tsx
<OceanBadge variant="secondary">Course</OceanBadge>
<OceanBadge variant="secondary">Dive</OceanBadge>
```
**Style**:
- `border-primary/20 bg-white/5 text-foreground/80`
- Subtle, muted

### 7. Outline
**Use for**: Minimal emphasis, tags
```tsx
<OceanBadge variant="outline">Optional</OceanBadge>
```
**Style**:
- `border-primary/20 bg-transparent text-foreground/70`
- Transparent background

---

## 📏 Badge Sizes

### Small
```tsx
<OceanBadge size="sm">Small</OceanBadge>
```
- `px-2 py-0.5 text-xs`
- Compact, for tight spaces

### Default (Standard)
```tsx
<OceanBadge>Default</OceanBadge>
// or
<OceanBadge size="default">Default</OceanBadge>
```
- `px-2.5 py-1 text-xs`
- Standard size for most use cases

### Large
```tsx
<OceanBadge size="lg">Large</OceanBadge>
```
- `px-3 py-1.5 text-sm`
- Prominent, for emphasis

---

## 🎯 Common Use Cases

### Status Badges
```tsx
// Booking statuses
<OceanBadge variant="info">Inquiry</OceanBadge>
<OceanBadge variant="warning">Reserved</OceanBadge>
<OceanBadge>Confirmed</OceanBadge>
<OceanBadge variant="success">Completed</OceanBadge>
<OceanBadge variant="danger">Cancelled</OceanBadge>

// Payment statuses
<OceanBadge variant="success">Fully Paid</OceanBadge>
<OceanBadge variant="warning">Partial</OceanBadge>
<OceanBadge variant="danger">Overdue</OceanBadge>
```

### Category Badges
```tsx
// Product categories (use secondary for less emphasis)
<OceanBadge variant="secondary">Course</OceanBadge>
<OceanBadge variant="secondary">Dive</OceanBadge>
<OceanBadge variant="secondary">Rental</OceanBadge>
<OceanBadge variant="secondary">Retail</OceanBadge>
```

### Feature Badges
```tsx
// Highlighting features (use primary for emphasis)
<OceanBadge>New</OceanBadge>
<OceanBadge>Popular</OceanBadge>
<OceanBadge>Featured</OceanBadge>
```

### Count Badges
```tsx
// Notification counts
<OceanBadge size="sm">3</OceanBadge>
<OceanBadge size="sm">12</OceanBadge>
```

---

## ✅ Best Practices

### DO's ✅
1. **Always use OceanBadge component** - Never create custom badge styles
2. **Use primary variant by default** - It's the standard neon cyan look
3. **Choose semantic variants** - success for positive, danger for negative, etc.
4. **Keep text concise** - 1-2 words maximum
5. **Use consistent casing** - Title Case or UPPERCASE for consistency

### DON'Ts ❌
1. **Don't override border colors** - Use the built-in variants
2. **Don't use white borders** - All badges use primary or colored borders
3. **Don't create custom badge classes** - Extend OceanBadge if needed
4. **Don't use badges for buttons** - Use OceanButton instead
5. **Don't make badges too large** - They should be compact indicators

---

## 🔧 Customization

If you need custom styling, extend the className:

```tsx
// Add custom spacing or positioning
<OceanBadge className="ml-2 mt-1">Badge</OceanBadge>

// Make text uppercase
<OceanBadge className="uppercase tracking-wider">Badge</OceanBadge>

// Adjust font weight
<OceanBadge className="font-black">Badge</OceanBadge>
```

**Never override**:
- Border colors (use variants instead)
- Background opacity (maintains design consistency)
- Border radius (always rounded-full)

---

## 📊 Variant Selection Guide

| State/Context | Variant | Example |
|---------------|---------|---------|
| Default status | `primary` | Confirmed, Active |
| Success/Complete | `success` | Paid, Verified, Completed |
| Warning/Pending | `warning` | Pending, Expiring |
| Error/Critical | `danger` | Cancelled, Failed, Overdue |
| Information | `info` | Draft, Reserved |
| Category/Type | `secondary` | Course, Dive, Rental |
| Minimal emphasis | `outline` | Optional, Extra |

---

## 🎨 Design Tokens

### Colors
- **Primary (Cyan)**: `#00a6d7` - Default neon cyan
- **Success (Emerald)**: `#10b981` - Green
- **Warning (Amber)**: `#f59e0b` - Yellow
- **Danger (Red)**: `#ef4444` - Red
- **Info (Blue)**: `#3b82f6` - Blue

### Border Opacity
- **Primary/Secondary**: `/20` to `/40` (20-40% opacity)
- **Colored variants**: `/40` (40% opacity)

### Background Opacity
- **Primary**: `/10` (10% opacity)
- **Secondary**: `white/5` (5% white)
- **Colored**: `/10` (10% opacity)

---

## 🚀 Migration Guide

### Old Pattern (DON'T USE)
```tsx
// ❌ Custom badge styling
<span className="px-2 py-1 rounded-full bg-blue-500 text-white text-xs">
  Badge
</span>

// ❌ White borders
<div className="border border-white/20 ...">Badge</div>
```

### New Pattern (USE THIS)
```tsx
// ✅ OceanBadge component
<OceanBadge>Badge</OceanBadge>

// ✅ With variant
<OceanBadge variant="success">Badge</OceanBadge>
```

---

## 📝 Examples in Context

### Booking Card
```tsx
<div className="flex items-center gap-2">
  <span className="text-lg font-bold">BK-79a8464a</span>
  <OceanBadge>Confirmed</OceanBadge>
</div>
<div className="flex items-center gap-2 mt-2">
  <span className="text-sm">USD 999</span>
  <OceanBadge variant="success" size="sm">Fully Paid</OceanBadge>
</div>
```

### Product Card
```tsx
<div className="flex justify-between items-start">
  <OceanBadge variant="secondary" size="sm">Course</OceanBadge>
  <OceanBadge size="sm">New</OceanBadge>
</div>
```

### Status List
```tsx
<div className="flex flex-wrap gap-2">
  <OceanBadge variant="success">Active</OceanBadge>
  <OceanBadge variant="warning">Pending Review</OceanBadge>
  <OceanBadge variant="info">Draft</OceanBadge>
</div>
```

---

## 🎯 Summary

**The OceanBadge component with PRIMARY variant is the universal standard for ALL badges in the application.**

- ✅ Default variant: `primary` (neon cyan)
- ✅ All borders use primary or semantic colors
- ✅ NO white borders anywhere
- ✅ Consistent rounded-full shape
- ✅ Subtle background glow effect
- ✅ Clean, modern, oceanic aesthetic

**Always use `<OceanBadge>` - never create custom badge styles!**
