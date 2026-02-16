import * as React from "react";
import { cn } from "../../lib/utils/cn";

const OceanCard = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }
>(({ className, interactive, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "rounded-xl border border-primary/10 bg-white/5 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-all duration-300",
            interactive && "hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-[0_0_0_1px_rgba(0,166,215,0.18),0_16px_55px_rgba(0,0,0,0.55)] cursor-pointer group",
            className
        )}
        {...props}
    />
));
OceanCard.displayName = "OceanCard";

const OceanCardHeader = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("flex flex-col space-y-1.5 p-4 md:p-6", className)}
        {...props}
    />
));
OceanCardHeader.displayName = "OceanCardHeader";

const OceanCardTitle = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
    <h3
        ref={ref}
        className={cn(
            "text-lg md:text-xl font-semibold text-white tracking-tight",
            className
        )}
        {...props}
    />
));
OceanCardTitle.displayName = "OceanCardTitle";

const OceanCardDescription = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <p
        ref={ref}
        className={cn("text-xs md:text-sm font-medium tracking-wide text-white/40", className)}
        {...props}
    />
));
OceanCardDescription.displayName = "OceanCardDescription";

const OceanCardContent = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-4 md:p-6 pt-0", className)} {...props} />
));
OceanCardContent.displayName = "OceanCardContent";

const OceanCardFooter = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("flex items-center p-4 md:p-6 pt-0", className)}
        {...props}
    />
));
OceanCardFooter.displayName = "OceanCardFooter";

export { OceanCard, OceanCardHeader, OceanCardFooter, OceanCardTitle, OceanCardDescription, OceanCardContent };
