import { cn } from '../../lib/utils/cn'

export function Table({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className="w-full overflow-x-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
            <table className={cn("w-full text-sm text-left", className)}>
                {children}
            </table>
        </div>
    )
}

export function TableHeader({ children }: { children: React.ReactNode }) {
    return (
        <thead className="bg-white/5 border-b border-white/10">
            {children}
        </thead>
    )
}

export function TableBody({ children }: { children: React.ReactNode }) {
    return <tbody className="divide-y divide-white/5">{children}</tbody>
}

export function TableHead({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <th className={cn("px-6 py-4 font-medium text-foreground/70", className)}>
            {children}
        </th>
    )
}

export function TableRow({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <tr className={cn("transition-colors hover:bg-white/[0.02]", className)}>
            {children}
        </tr>
    )
}

export function TableCell({ children, className }: { children: React.ReactNode, className?: string }) {
    return <td className={cn("px-6 py-4", className)}>{children}</td>
}
