import * as React from "react";
import { cn } from "../../lib/utils/cn";

export interface OceanInputProps
    extends React.InputHTMLAttributes<HTMLInputElement> { }

const OceanInput = React.forwardRef<HTMLInputElement, OceanInputProps>(
    ({ className, type, ...props }, ref) => {
        return (
            <input
                type={type}
                className={cn(
                    "flex h-11 w-full rounded-xl border border-primary/20 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-foreground/40",
                    "backdrop-blur-xl transition-all duration-200",
                    "focus:border-primary/50 focus:ring-1 focus:ring-primary/20 focus:outline-none focus:shadow-[0_0_15px_rgba(0,166,215,0.1)]",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            />
        );
    }
);
OceanInput.displayName = "OceanInput";

export { OceanInput };

