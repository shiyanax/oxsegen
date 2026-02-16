import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils/cn";
import { Loader2 } from 'lucide-react'

const oceanButtonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] rounded-xl",
    {
        variants: {
            variant: {
                primary:
                    "bg-transparent text-primary border border-primary hover:bg-primary/10 hover:border-primary/60 active:scale-95 transition-all duration-300",
                secondary:
                    "bg-white/5 text-foreground border border-primary/20 backdrop-blur hover:bg-primary/10 hover:border-primary/30",
                ghost:
                    "bg-transparent hover:bg-white/6 text-foreground/70 hover:text-foreground transition-colors",
                glass:
                    "bg-white/5 text-foreground backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.40)] hover:bg-white/8",
                "glass-elevated":
                    "bg-white/5 text-foreground border border-primary/20 backdrop-blur-xl shadow-[0_0_0_1px_rgba(0,166,215,0.25),0_12px_50px_rgba(0,0,0,0.55)] hover:border-primary/30",
                outline:
                    "bg-transparent text-primary border border-primary/40 hover:bg-primary/5 hover:border-primary/60",
                success:
                    "bg-transparent text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/10 hover:border-emerald-500/60 active:scale-95 transition-all duration-300",
                destructive:
                    "bg-transparent text-red-500 border border-red-500 hover:bg-red-500/10 hover:border-red-500/60 active:scale-95 transition-all duration-300",
            },
            size: {
                default: "h-11 px-5",
                sm: "h-9 px-4 text-xs",
                lg: "h-13 px-8 text-base",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "default",
        },
    }
);

export interface OceanButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof oceanButtonVariants> {
    asChild?: boolean;
    isLoading?: boolean;
}

const OceanButton = React.forwardRef<HTMLButtonElement, OceanButtonProps>(
    ({ className, variant, size, asChild = false, isLoading = false, children, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={cn(oceanButtonVariants({ variant, size, className }))}
                ref={ref}
                disabled={props.disabled || isLoading}
                {...props}
            >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {children}
            </Comp>
        );
    }
);
OceanButton.displayName = "OceanButton";

export { OceanButton, oceanButtonVariants };
