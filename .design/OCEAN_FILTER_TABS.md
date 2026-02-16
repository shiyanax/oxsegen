# OceanFilterTabs Component

## 🎯 Purpose

Universal filter tabs component for the entire application. Use this component for ALL filter/tab implementations to ensure consistency and DRY principles.

## ✅ When to Use

Use `OceanFilterTabs` for:
- Category filters (e.g., "All", "Course", "Dive", "Rental")
- Status filters (e.g., "Upcoming", "Past", "All")
- View toggles (e.g., "Active", "Archived", "Draft")
- Any horizontal filter/tab navigation

## ❌ When NOT to Use

Do NOT use for:
- Vertical navigation (use sidebar instead)
- Multi-step wizards (use stepper component)
- Content tabs with panels (use shadcn Tabs component)

---

## 📖 Usage

### Basic Example

```tsx
import { OceanFilterTabs } from '@/components/ocean';

const tabs = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' }
];

function MyComponent() {
  const [activeTab, setActiveTab] = useState('all');

  return (
    <OceanFilterTabs 
      tabs={tabs} 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
    />
  );
}
```

### Dynamic Tabs

```tsx
// POS Page - Category filters
const categories = ['all', 'course', 'dive', 'rental', 'retail'];

<OceanFilterTabs
  tabs={categories.map(cat => ({ value: cat, label: cat }))}
  activeTab={activeCategory}
  onTabChange={setActiveCategory}
/>
```

### With Custom Styling

```tsx
<OceanFilterTabs
  tabs={tabs}
  activeTab={activeTab}
  onTabChange={setActiveTab}
  className="mb-6" // Add custom spacing
/>
```

---

## 🎨 Design Specifications

### Active Tab
- **Background**: Transparent (`bg-transparent`)
- **Text**: Primary cyan (`text-primary`)
- **Border**: Primary (`border-primary`)
- **Hover**: Subtle primary background (`hover:bg-primary/10`)
- **NO glow effects**

### Inactive Tab
- **Background**: Subtle white (`bg-white/5`)
- **Text**: Muted white (`text-white/50`)
- **Border**: Subtle primary (`border-primary/10`)
- **Hover**: Enhanced white background and border

### Common Styles
- **Shape**: Rounded (`rounded-xl`)
- **Padding**: `px-6 py-2.5`
- **Font**: Bold, small (`text-sm font-bold`)
- **Transition**: Smooth (`transition-all`)
- **Scroll**: Horizontal scroll with snap (`overflow-x-auto snap-x`)

---

## 📋 Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `tabs` | `OceanFilterTab[]` | ✅ Yes | Array of tab objects with `value` and `label` |
| `activeTab` | `string` | ✅ Yes | Currently active tab value |
| `onTabChange` | `(value: string) => void` | ✅ Yes | Callback when tab is clicked |
| `className` | `string` | ❌ No | Additional CSS classes for the container |

### OceanFilterTab Interface

```tsx
interface OceanFilterTab {
  value: string;  // Unique identifier for the tab
  label: string;  // Display text for the tab
}
```

---

## 🔄 Migration Guide

### Before (Custom Implementation)

```tsx
// ❌ DON'T DO THIS
<div className="flex gap-2 overflow-x-auto">
  {categories.map(cat => (
    <button
      key={cat}
      onClick={() => setActiveCategory(cat)}
      className={cn(
        "px-6 py-3 rounded-xl text-sm font-bold transition-all border",
        activeCategory === cat
          ? "bg-transparent text-primary border-primary"
          : "bg-white/5 text-white/50 border-primary/10"
      )}
    >
      {cat}
    </button>
  ))}
</div>
```

### After (OceanFilterTabs)

```tsx
// ✅ DO THIS
<OceanFilterTabs
  tabs={categories.map(cat => ({ value: cat, label: cat }))}
  activeTab={activeCategory}
  onTabChange={setActiveCategory}
/>
```

---

## 📍 Current Usage

The component is currently used in:

1. **POS Page** (`/app/finance/pos`)
   - Category filters: All, Course, Dive, Rental, Retail, Room

2. **Trips List Page** (`/app/trips`)
   - Status filters: Upcoming, Past, All

3. **More pages to be migrated...**

---

## ✅ Benefits

1. **DRY Principle**: One component, used everywhere
2. **Consistency**: Same look and feel across the app
3. **Maintainability**: Fix once, applies everywhere
4. **No Glow Issues**: Built-in clean styling without overflow problems
5. **Type Safety**: TypeScript interfaces for props
6. **Accessibility**: Proper button semantics

---

## 🚀 Future Enhancements

Potential improvements:
- Add icon support for tabs
- Add badge/count support
- Add disabled state
- Add loading state
- Add keyboard navigation (arrow keys)
- Add ARIA labels for accessibility

---

## 🎯 Design System Compliance

This component follows the Oceanic design system:
- ✅ Primary color borders (no white borders)
- ✅ Subtle backgrounds
- ✅ Clean transitions
- ✅ No glow effects
- ✅ Mobile-first responsive
- ✅ Consistent spacing

---

## 📝 Notes

- Always use this component instead of creating custom filter buttons
- If you need different styling, extend this component or propose changes
- Keep tabs concise (1-2 words per label)
- Use capitalization consistently (either all lowercase, all uppercase, or title case)
