# Universal Button Design System

## Core Principles

1. **NO FILLED BACKGROUNDS** - All buttons use transparent or semi-transparent backgrounds
2. **NO WHITE BORDERS** - Only use primary (neon) color borders or no borders
3. **CONSISTENT GLOW EFFECTS** - Active/hover states use neon glow shadows
4. **UNIFORM SIZING** - Use standardized height and padding values

---

## Button Variants (OceanButton Component)

### 1. Primary (Default)
**Use for**: Main actions, CTAs
```tsx
<OceanButton>Action</OceanButton>
// or
<OceanButton variant="primary">Action</OceanButton>
```
**Style**:
- Border: `border-primary`
- Text: `text-primary`
- Background: `bg-transparent`
- Glow: `shadow-[0_0_15px_rgba(0,166,215,0.5)]`
- Hover: `hover:bg-primary/10 hover:shadow-[0_0_25px_rgba(0,166,215,0.6)]`

### 2. Secondary
**Use for**: Secondary actions, less emphasis
```tsx
<OceanButton variant="secondary">Action</OceanButton>
```
**Style**:
- Border: `border-primary/20`
- Text: `text-foreground`
- Background: `bg-white/5`
- Hover: `hover:bg-primary/10 hover:border-primary/30`

### 3. Ghost
**Use for**: Tertiary actions, icon buttons
```tsx
<OceanButton variant="ghost">Action</OceanButton>
```
**Style**:
- Border: None
- Text: `text-foreground/70`
- Background: `bg-transparent`
- Hover: `hover:bg-white/6 hover:text-foreground`

### 4. Success
**Use for**: Confirmation, completion states
```tsx
<OceanButton variant="success">Ready</OceanButton>
```
**Style**:
- Border: `border-emerald-500/40`
- Text: `text-emerald-400`
- Background: `bg-transparent`
- Glow: `shadow-[0_0_15px_rgba(16,185,129,0.4)]`
- Hover: `hover:bg-emerald-500/10 hover:border-emerald-500/60`

### 5. Destructive
**Use for**: Delete, cancel, dangerous actions
```tsx
<OceanButton variant="destructive">Delete</OceanButton>
```
**Style**:
- Border: `border-red-500`
- Text: `text-red-500`
- Background: `bg-transparent`
- Glow: `shadow-[0_0_15px_rgba(239,68,68,0.5)]`
- Hover: `hover:bg-red-500/10 hover:shadow-[0_0_25px_rgba(239,68,68,0.6)]`

### 6. Outline
**Use for**: Alternative primary action
```tsx
<OceanButton variant="outline">Action</OceanButton>
```
**Style**:
- Border: `border-primary/40`
- Text: `text-primary`
- Background: `bg-transparent`
- Hover: `hover:bg-primary/5 hover:border-primary/60`

---

## Custom Toggle/Filter Buttons

For custom toggle buttons (tabs, filters, view modes), use this pattern:

### Active State
```tsx
className={`
  bg-primary/10 
  text-primary 
  border border-primary/40 
  shadow-[0_0_15px_rgba(0,166,215,0.3)]
  hover:bg-primary/15
`}
```

### Inactive State
```tsx
className={`
  bg-white/5 
  text-white/50 
  border border-primary/10 
  hover:bg-white/10 
  hover:border-primary/20
  hover:text-white/70
`}
```

### Example Implementation
```tsx
<button
  className={cn(
    "px-6 py-2.5 rounded-xl text-sm font-bold transition-all border",
    isActive
      ? "bg-primary/10 text-primary border-primary/40 shadow-[0_0_15px_rgba(0,166,215,0.3)]"
      : "bg-white/5 text-white/50 border-primary/10 hover:bg-white/10 hover:border-primary/20"
  )}
>
  Label
</button>
```

---

## Size Variants

### Default
- Height: `h-11`
- Padding: `px-5`
- Text: `text-sm`

### Small
- Height: `h-9`
- Padding: `px-4`
- Text: `text-xs`

### Large
- Height: `h-13`
- Padding: `px-8`
- Text: `text-base`

### Icon
- Size: `h-10 w-10`
- No padding (icon centered)

---

## Common Mistakes to Avoid

❌ **NEVER DO THIS**:
```tsx
// Filled background with text-black
className="bg-primary text-black"

// White borders
className="border-white/10"

// Mixed design patterns
className="bg-emerald-500 text-white"
```

✅ **ALWAYS DO THIS**:
```tsx
// Transparent with primary border and glow
className="bg-transparent text-primary border border-primary shadow-[0_0_15px_rgba(0,166,215,0.5)]"

// Or use OceanButton component
<OceanButton variant="primary">Action</OceanButton>
```

---

## Migration Checklist

When updating existing buttons:

1. ✅ Remove any `bg-primary text-black` combinations
2. ✅ Replace `border-white/*` with `border-primary/*`
3. ✅ Add glow shadows for active states
4. ✅ Use `bg-transparent` or `bg-white/5` for backgrounds
5. ✅ Add hover states with `hover:bg-primary/10`
6. ✅ Ensure consistent border radius (`rounded-xl` or `rounded-lg`)
7. ✅ Use OceanButton component when possible

---

## Color Reference

### Primary (Neon Blue)
- Base: `#00a6d7`
- Border: `border-primary` or `border-primary/40`
- Text: `text-primary`
- Glow: `rgba(0,166,215,0.5)`

### Success (Emerald)
- Border: `border-emerald-500/40`
- Text: `text-emerald-400`
- Glow: `rgba(16,185,129,0.4)`

### Destructive (Red)
- Border: `border-red-500`
- Text: `text-red-500`
- Glow: `rgba(239,68,68,0.5)`

### Neutral
- Border: `border-primary/20` (subtle hint)
- Text: `text-foreground` or `text-white/70`
- Background: `bg-white/5`
