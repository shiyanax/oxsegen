import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OceanButton } from './OceanButton';
import { cn } from '../../lib/utils/cn';

interface OceanBackButtonProps {
    to?: string;
    onClick?: () => void;
    className?: string;
}

export function OceanBackButton({ to, onClick, className }: OceanBackButtonProps) {
    const navigate = useNavigate();

    const handleClick = () => {
        if (onClick) {
            onClick();
        } else if (to) {
            navigate(to);
        } else {
            navigate(-1); // Default to go back 1 step
        }
    };

    return (
        <OceanButton
            variant="ghost"
            onClick={handleClick}
            className={cn("size-10 p-0 hover:bg-white/10 text-white/80 hover:text-white transition-colors", className)}
            title="Go Back"
        >
            <ArrowLeft className="size-6" />
        </OceanButton>
    );
}
