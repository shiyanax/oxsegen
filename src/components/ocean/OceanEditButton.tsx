import * as React from "react";
import { Link } from "react-router-dom";
import { Pencil } from "lucide-react";
import { OceanButton, type OceanButtonProps } from "./OceanButton";
import { cn } from "../../lib/utils/cn";

interface OceanEditButtonProps extends Omit<OceanButtonProps, "children"> {
    to?: string;
    label?: string;
    iconOnly?: boolean;
}

const OceanEditButton = React.forwardRef<HTMLButtonElement, OceanEditButtonProps>(
    ({ className, to, label = "Edit", iconOnly = false, onClick, variant = "secondary", ...props }, ref) => {

        const content = (
            <>
                <Pencil className={cn("size-4", !iconOnly && "mr-2")} />
                {!iconOnly && label}
            </>
        );

        if (to) {
            return (
                <OceanButton
                    variant={variant}
                    className={cn(className, iconOnly && "size-10 p-0")}
                    asChild
                    {...props}
                >
                    <Link to={to}>
                        {content}
                    </Link>
                </OceanButton>
            );
        }

        return (
            <OceanButton
                ref={ref}
                variant={variant}
                className={cn(className, iconOnly && "size-10 p-0")}
                onClick={onClick}
                {...props}
            >
                {content}
            </OceanButton>
        );
    }
);
OceanEditButton.displayName = "OceanEditButton";

export { OceanEditButton, type OceanEditButtonProps };
