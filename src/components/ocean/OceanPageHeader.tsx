// OceanPageHeader.tsx - Standardized Page Header (Refactored for Mobile)
import { ReactNode } from 'react';
import { OceanBackButton } from './OceanBackButton';
import { cn } from '../../lib/utils/cn';

interface OceanPageHeaderProps {
    title: string | ReactNode;
    subtitle?: ReactNode;
    statusBadge?: ReactNode;
    actions?: ReactNode;
    backTo?: string;
    onBack?: () => void;
    className?: string;
    description?: string;
}

export function OceanPageHeader({
    title,
    subtitle,
    statusBadge,
    actions,
    backTo,
    onBack,
    className,
    description
}: OceanPageHeaderProps) {
    return (
        <div className={cn("flex flex-col gap-4 mb-8", className)}>
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex items-start gap-4">
                    {(backTo || onBack) && (
                        <div className="mt-1 flex-shrink-0">
                            <OceanBackButton to={backTo} onClick={onBack} />
                        </div>
                    )}
                    <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight break-words">
                                {title}
                            </h1>
                            {statusBadge && (
                                <div className="inline-flex">
                                    {statusBadge}
                                </div>
                            )}
                        </div>
                        {(subtitle || description) && (
                            <div className="text-xs sm:text-sm text-white/50 max-w-2xl leading-relaxed">
                                {subtitle}
                                {description && <p className="mt-1">{description}</p>}
                            </div>
                        )}
                    </div>
                </div>

                {actions && (
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap md:justify-end">
                        {actions}
                    </div>
                )}
            </div>

            {/* Optional divider for mobile visual separation if needed */}
            <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent md:hidden" />
        </div>
    );
}
