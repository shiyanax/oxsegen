import * as React from "react";
import { cn } from "../../lib/utils/cn";

// Define the icon type manually to avoid lucide-react export issues in ESM/Vite
export type LucideIcon = React.ComponentType<{ className?: string; size?: string | number }>;

export interface OceanFilterTab {
    value: string;
    label: string;
    icon?: LucideIcon;
}

export interface OceanFilterTabsProps {
    tabs: OceanFilterTab[];
    activeTab: string;
    onTabChange: (value: string) => void;
    className?: string;
}

/**
 * Universal filter tabs component for the entire app.
 * Use this instead of custom button implementations for consistency.
 */
export function OceanFilterTabs({ tabs, activeTab, onTabChange, className }: OceanFilterTabsProps) {
    return (
        <div className={cn("flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory", className)}>
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    onClick={() => onTabChange(tab.value)}
                    className={cn(
                        "px-6 py-2.5 rounded-xl text-sm font-bold transition-all border snap-start shrink-0 flex items-center gap-2",
                        activeTab === tab.value
                            ? "bg-transparent text-primary border-primary hover:bg-primary/10"
                            : "bg-white/5 text-white/50 border-primary/10 hover:bg-white/10 hover:border-primary/20"
                    )}
                >
                    {tab.icon && <tab.icon className="size-4" />}
                    <span className="capitalize">{tab.label}</span>
                </button>
            ))}
        </div>
    );
}
