import React from 'react'
import { cn } from '../../lib/utils/cn'
import { Loader2 } from 'lucide-react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
}

export function Button({
    className,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    children,
    ...props
}: ButtonProps) {
    const variants = {
        primary: 'bg-transparent text-primary border border-primary shadow-[0_0_15px_rgba(0,166,215,0.5)] hover:bg-primary/10 hover:shadow-[0_0_20px_rgba(0,166,215,0.6)] active:scale-95',
        secondary: 'bg-white/5 text-foreground border border-white/12 hover:bg-white/8 backdrop-blur-xl',
        outline: 'bg-transparent border border-white/10 hover:bg-white/5',
        ghost: 'bg-transparent hover:bg-white/6',
        danger: 'bg-red-500/20 text-red-500 border border-red-500/20 hover:bg-red-500/30',
    }

    const sizes = {
        sm: 'h-9 px-3 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
    }

    return (
        <button
            className={cn(
                'inline-flex items-center justify-center rounded-xl font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-50 disabled:pointer-events-none',
                variants[variant],
                sizes[size],
                className
            )}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {children}
        </button>
    )
}
