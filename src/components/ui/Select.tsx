import React from 'react'
import { cn } from '../../lib/utils/cn'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string
    error?: string
    hint?: string
}

export function Select({
    className,
    label,
    error,
    hint,
    children,
    ...props
}: SelectProps) {
    return (
        <div className="w-full space-y-2">
            {label && (
                <label className="text-xs md:text-sm font-medium tracking-wide text-white/70 ml-1">
                    {label}
                </label>
            )}
            <select
                className={cn(
                    'w-full h-11 bg-[#0b1221] border border-white/10 rounded-xl px-4 py-2 text-sm text-white/90 transition-all focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl appearance-none cursor-pointer',
                    error && 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50',
                    className
                )}
                {...props}
            >
                {children}
            </select>
            {error ? (
                <p className="text-[10px] md:text-xs text-red-400/90 ml-1">{error}</p>
            ) : hint ? (
                <p className="text-[10px] md:text-xs text-foreground/40 ml-1">{hint}</p>
            ) : null}
        </div>
    )
}
