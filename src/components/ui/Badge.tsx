import { cn } from '../../lib/utils/cn'

interface BadgeProps {
    children: React.ReactNode
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary'
    className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
    const variants = {
        default: 'border-white/12 bg-white/5 text-foreground/80',
        primary: 'border-primary/40 bg-primary/10 text-primary',
        success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
        warning: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
        danger: 'border-red-500/40 bg-red-500/10 text-red-400',
        info: 'border-sky-500/40 bg-sky-500/10 text-sky-400',
    }

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border transition-colors',
                variants[variant],
                className
            )}
        >
            {children}
        </span>
    )
}
