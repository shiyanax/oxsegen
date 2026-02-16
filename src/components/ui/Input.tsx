import React from 'react'
import { cn } from '../../lib/utils/cn'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string
    error?: string
    hint?: string
    leftIcon?: React.ReactNode
    rightIcon?: React.ReactNode
}

export function Input({
    className,
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    type,
    ...props
}: InputProps) {
    return (
        <div className="w-full space-y-2">
            {label && (
                <label className="text-xs md:text-sm font-medium tracking-wide text-white/70 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {leftIcon && (
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40 group-focus-within:text-primary transition-colors">
                        {leftIcon}
                    </div>
                )}
                <input
                    type={type}
                    className={cn(
                        'w-full h-11 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm text-white/90 transition-all placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-primary/40 focus:border-primary/40 focus:bg-white/8 backdrop-blur-xl',
                        leftIcon && 'pl-11',
                        rightIcon && 'pr-11',
                        error && 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50',
                        className
                    )}
                    {...props}
                />
                {rightIcon && (
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40 group-focus-within:text-primary transition-colors">
                        {rightIcon}
                    </div>
                )}
            </div>
            {error ? (
                <p className="text-[10px] md:text-xs text-red-400/90 ml-1">{error}</p>
            ) : hint ? (
                <p className="text-[10px] md:text-xs text-foreground/40 ml-1">{hint}</p>
            ) : null}
        </div>
    )
}

