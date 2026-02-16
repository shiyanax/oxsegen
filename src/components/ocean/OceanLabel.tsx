import * as React from "react";
import { cn } from "../../lib/utils/cn";

export interface OceanLabelProps
    extends React.LabelHTMLAttributes<HTMLLabelElement> { }

const OceanLabel = React.forwardRef<HTMLLabelElement, OceanLabelProps>(
    ({ className, ...props }, ref) => {
        return (
            <label
                ref={ref}
                className={cn(
                    "text-sm font-medium text-foreground/90 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                    className
                )}
                {...props}
            />
        );
    }
);
OceanLabel.displayName = "OceanLabel";

export { OceanLabel };

