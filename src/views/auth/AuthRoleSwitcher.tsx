import { Link } from 'react-router-dom';
import { ROLES_CONFIG } from '../../lib/saas/config';

interface AuthRoleSwitcherProps {
    activeRole: string;
    mode: 'login' | 'signup';
    title: string;
    subtitle: string;
    backLabel: string;
}

export function AuthRoleSwitcher({ activeRole, mode, title, subtitle, backLabel }: AuthRoleSwitcherProps) {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="space-y-2 lg:space-y-4">
                {mode === 'signup' && (
                    <div className="inline-flex px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold tracking-widest uppercase mb-1">
                        New Deployment
                    </div>
                )}
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-white">{title}</h2>
                <p className="text-sm md:text-base leading-relaxed text-foreground/90 text-white/50 max-w-sm">{subtitle}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {ROLES_CONFIG.map((config) => {
                    const Icon = config.icon
                    const isActive = config.role === activeRole

                    return (
                        <Link
                            key={config.role}
                            to={`/login/${config.role}`} // Adjusted to match current project route
                            className={`group relative flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${isActive
                                ? 'bg-primary/10 border-primary/40 shadow-[0_0_20px_rgba(0,166,215,0.15)] ring-1 ring-primary/20'
                                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                                }`}
                        >
                            <div className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${isActive ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,166,215,0.4)]' : 'bg-white/5 text-white/40 group-hover:text-white/60'
                                }`}>
                                <Icon className="size-5" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className={`text-[11px] font-bold tracking-wide uppercase ${isActive ? 'text-primary' : 'text-white/70'}`}>
                                    {config.label}
                                </span>
                                <span className="text-[10px] text-white/40 leading-none mt-0.5 tracking-tight">{config.description}</span>
                            </div>
                        </Link>
                    )
                })}
            </div>

            <div className="pt-4 border-t border-white/10">
                <Link to="/" className="text-xs md:text-sm font-medium tracking-wide text-foreground/70 text-white/40 hover:text-white flex items-center gap-2 transition-colors group">
                    <span className="group-hover:-translate-x-1 transition-transform">←</span>
                    <span>{backLabel}</span>
                </Link>
            </div>
        </div>
    );
}

