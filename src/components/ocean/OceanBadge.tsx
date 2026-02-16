import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils/cn";

const oceanBadgeVariants = cva(
    "inline-flex items-center justify-center rounded-full font-medium transition-all",
    {
        variants: {
            variant: {
                primary:
                    "border border-primary/40 bg-primary/10 text-primary",
                secondary:
                    "border border-primary/20 bg-white/5 text-primary/80",
                success:
                    "border border-green-500/40 bg-green-500/10 text-green-400",
                warning:
                    "border border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
                danger:
                    "border border-red-500/40 bg-red-500/10 text-red-400",
                info:
                    "border border-blue-500/40 bg-blue-500/10 text-blue-400",
                outline:
                    "border border-primary/20 bg-transparent text-foreground/70",
            },
            size: {
                sm: "px-2 py-0.5 text-xs",
                default: "px-2.5 py-1 text-xs",
                lg: "px-3 py-1.5 text-sm",
            },
        },
        defaultVariants: {
            variant: "secondary",
            size: "default",
        },
    }
);

export interface OceanBadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof oceanBadgeVariants> { }

const OceanBadge = React.forwardRef<HTMLDivElement, OceanBadgeProps>(
    ({ className, variant, size, ...props }, ref) => {
        return (
            <div
                className={cn(oceanBadgeVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        );
    }
);
OceanBadge.displayName = "OceanBadge";

export { OceanBadge, oceanBadgeVariants };
