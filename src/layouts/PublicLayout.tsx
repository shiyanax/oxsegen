import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { OceanButton, OceanBackground } from '../components/ocean'
import { cn } from '../lib/utils/cn'
import { setDocumentTitle } from '../lib/utils/seo'
import { Menu, CircleUser } from 'lucide-react'
import logo from '../assets/logo.svg'

export function PublicLayout() {
    const [isScrolled, setIsScrolled] = useState(false)
    const location = useLocation()
    const isExplore = location.pathname.startsWith('/app') // In this project, /app is explore

    useEffect(() => {
        setDocumentTitle('Management for Dive Centers')
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const navLinks = [
        { path: '/', label: 'Home' },
    ]

    return (
        <div className={cn(
            "min-h-screen text-white flex flex-col selection:bg-primary/30 selection:text-white",
            isExplore ? "bg-transparent" : "bg-[#0c1222]"
        )}>
            {!isExplore && <OceanBackground />}

            {/* Navigation */}
            <header className={cn(
                "fixed top-0 left-0 right-0 z-50 w-full border-b border-white/5 bg-[#0c1222]/80 backdrop-blur-xl transition-all duration-300 h-16 flex items-center",
                isScrolled && "shadow-2xl border-white/10"
            )}>
                <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 active:scale-95 transition-transform">
                        <img src={logo} alt="OXSEGEN" className="h-4 md:h-4.5 w-auto opacity-90 hover:opacity-100 transition-opacity" />
                    </Link>

                    {/* Desktop menu */}
                    {/* Desktop menu - Centered */}
                    <nav className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-1" aria-label="Main navigation">
                        {navLinks.map((link) => (
                            <Link key={link.path} to={link.path}>
                                <OceanButton
                                    variant="ghost"
                                    size="sm"
                                    className={cn(
                                        "text-xs font-semibold tracking-wide",
                                        location.pathname === link.path ? "text-primary font-bold" : "text-white/50 hover:text-white"
                                    )}
                                >
                                    {link.label}
                                </OceanButton>
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Login - Right Aligned */}
                    <div className="hidden md:block">
                        <Link to="/login">
                            <button className="flex items-center gap-2 pr-1 pl-3 py-1 rounded-full border border-white/10 bg-white/5 hover:shadow-[0_2px_8px_rgba(0,166,215,0.15)] transition-all hover:bg-white/10 group">
                                <Menu className="h-4 w-4 text-white/70 group-hover:text-primary transition-colors" />
                                <div className="h-7 w-7 bg-white/10 rounded-full flex items-center justify-center text-white/50 group-hover:text-white transition-colors">
                                    <CircleUser className="h-5 w-5" />
                                </div>
                            </button>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <Link to="/login">
                            <button className="flex items-center gap-2 pr-1 pl-3 py-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 active:scale-95 transition-all">
                                <Menu className="h-4 w-4 text-white/70" />
                                <div className="h-7 w-7 bg-white/10 rounded-full flex items-center justify-center text-white/50">
                                    <CircleUser className="h-5 w-5" />
                                </div>
                            </button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero / Content */}
            <main className={cn(
                "flex-1 relative z-10",
                !isExplore && "pt-16 pb-24 md:pb-0"
            )}>
                <Outlet />
            </main>

            {/* Bottom Nav / Footer (Optional - v1 had it) */}
            {!isExplore && (
                <footer className="relative z-10 border-t border-white/5 py-10 bg-black/40 backdrop-blur-xl">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center space-x-2">
                            <img src={logo} alt="Oxsegen" className="h-3 w-auto opacity-50" />
                        </div>
                        <p className="text-[10px] text-white/30 tracking-widest uppercase">© {new Date().getFullYear()} Oxsegen DCMS. The Operating System for the Ocean.</p>
                    </div>
                </footer>
            )}
        </div>
    )
}

