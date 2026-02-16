
// AppLayout.tsx - Refactored for Mobile-First Responsive Design
import { useState, useRef, useEffect } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { authService } from '../lib/supabase/auth'
import {
    LayoutDashboard,
    Calendar,
    Settings,
    CheckSquare,
    Ship,
    MapPin,
    ShoppingBag,
    LogOut,
    Menu,
    X,
    ChevronDown,
    User,
    Users,
    FileText,
    Wrench,
    Gauge,
    Database,
    Wind,
    Anchor,
    CreditCard,
    Receipt,
    History,
    PieChart,
    Wallet,
    Bell
} from 'lucide-react'

import { toastSuccess, toastError } from '../components/ui/Toast'
import logo from '../assets/logo.svg'
import { cn } from '../lib/utils/cn'

export function AppLayout() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const profileRef = useRef<HTMLDivElement>(null)

    // Close profile dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handleLogout = async () => {
        try {
            await authService.signOut()
            toastSuccess('Logged out successfully')
            navigate('/login')
        } catch (error) {
            toastError(error)
        }
    }

    const navigationGroups = [
        {
            title: 'Management',
            items: [
                { label: 'Dashboard', icon: LayoutDashboard, path: '/app' },
                { label: 'Bookings', icon: CheckSquare, path: '/app/bookings' },
                { label: 'Planner', icon: Calendar, path: '/app/planner' },
                { label: 'Trips', icon: Ship, path: '/app/trips' },
                { label: 'Customers', icon: Users, path: '/app/customers' },
                { label: 'Registrations', icon: FileText, path: '/app/registrations' },
                { label: 'Sessions', icon: Calendar, path: '/app/sessions' },
            ]
        },
        {
            title: 'Financials',
            items: [
                { label: 'POS Terminal', icon: CreditCard, path: '/app/finance/pos' },
                { label: 'Invoices', icon: Receipt, path: '/app/finance/invoices' },
                { label: 'Expenses', icon: Wallet, path: '/app/finance/expenses' },
                { label: 'Cash Shifts', icon: History, path: '/app/finance/cash-shifts' },
                { label: 'Reporting', icon: PieChart, path: '/app/finance/reporting' },
            ]
        },
        {
            title: 'Machines',
            items: [
                { label: 'Maintenance', icon: Wrench, path: '/app/maintenance' },
                { label: 'Compressors', icon: Gauge, path: '/app/machines/compressors' },
                { label: 'Cylinders', icon: Database, path: '/app/machines/cylinders' },
                { label: 'Fills', icon: Wind, path: '/app/machines/fills' },
                { label: 'Boats', icon: Anchor, path: '/app/machines/boats' },
            ]
        },
        {
            title: 'Setup',
            items: [
                { label: 'Fleet', icon: Ship, path: '/app/setup/fleet' },
                { label: 'Dive Sites', icon: MapPin, path: '/app/setup/dive-sites' },
                { label: 'Product Setup', icon: ShoppingBag, path: '/app/setup/products' },
                { label: 'Templates', icon: Calendar, path: '/app/setup/trip-templates' },
                { label: 'Settings', icon: Settings, path: '/app/settings' },
                { label: 'Onboarding', icon: CheckSquare, path: '/app/onboarding' },
            ]
        }
    ]

    const getPageTitle = () => {
        for (const group of navigationGroups) {
            const current = group.items.find(item => location.pathname.startsWith(item.path) && item.path !== '/app')
            if (location.pathname === '/app') return 'Dashboard'
            if (current) return current.label
        }
        return 'App'
    }

    const bgColor = "bg-[#0c1222]"

    return (
        <div className={`flex h-screen ${bgColor} text-white font-sans overflow-hidden`}>
            {/* Mobile Sidebar Overlay */}
            <div
                className={cn(
                    "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300",
                    isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Sidebar / Drawer */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-72 border-r border-white/5 flex flex-col transition-all duration-300 ease-in-out lg:static lg:translate-x-0 bg-[#0c1222]/95 backdrop-blur-xl",
                    isMobileMenuOpen ? "translate-x-0 shadow-[0_0_50px_rgba(0,0,0,0.5)]" : "-translate-x-full"
                )}
            >
                {/* Drawer Header */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-white/5">
                    <Link to="/app" className="flex items-center gap-2">
                        <img src={logo} alt="Oxsegen" className="h-5 w-auto" />
                    </Link>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="lg:hidden h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white transition-colors"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Navigation Scrollable */}
                <nav className="flex-1 px-4 py-6 space-y-8 overflow-y-auto scrollbar-hide">
                    {navigationGroups.map((group) => (
                        <div key={group.title} className="space-y-2">
                            <div className="px-3">
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">{group.title}</p>
                            </div>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const isActive = location.pathname === item.path || (item.path !== '/app' && location.pathname.startsWith(item.path))
                                    return (
                                        <Link
                                            key={item.label}
                                            to={item.path}
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden",
                                                isActive
                                                    ? "bg-primary/10 text-primary font-semibold shadow-[0_0_20px_rgba(0,166,215,0.1)] border border-primary/20"
                                                    : "text-white/50 hover:text-white hover:bg-white/5 border border-transparent"
                                            )}
                                        >
                                            {isActive && (
                                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-primary rounded-r-full" />
                                            )}
                                            <item.icon className={cn(
                                                "size-5 transition-colors",
                                                isActive ? "text-primary" : "text-white/30 group-hover:text-white/70"
                                            )} />
                                            <span className="text-sm">{item.label}</span>
                                        </Link>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Footer / Logout Button at bottom of sidebar */}
                <div className="p-4 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-white/50 hover:text-red-400 hover:bg-red-400/5 transition-all text-sm group"
                    >
                        <LogOut className="size-5 group-hover:scale-110 transition-transform" />
                        <span>Sign Out</span>
                    </button>
                    <div className="mt-4 px-3 flex items-center justify-between">
                        <span className="text-[10px] text-white/20">Oxsegen v1.0</span>
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                </div>
            </aside>

            {/* Main Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header (Production-grade mobile sticky) */}
                <header className="h-16 shrink-0 border-b border-white/5 bg-[#0c1222]/80 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            className="lg:hidden h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-95"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="size-5" />
                        </button>

                        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-2">
                            <div className="flex items-center gap-2">
                                <span className="hidden lg:inline text-white/30 text-[10px] uppercase font-bold tracking-widest">Oxsegen</span>
                                <span className="hidden lg:inline text-white/10 text-sm">/</span>
                                <h2 className="text-sm lg:text-base font-bold text-white tracking-tight">{getPageTitle()}</h2>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="h-10 w-10 relative flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white/70 transition-all">
                            <Bell className="size-5" />
                            <div className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary border-2 border-[#0c1222]" />
                        </button>

                        <div className="relative" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="h-10 w-10 rounded-xl border border-white/10 overflow-hidden bg-gradient-to-br from-primary/80 to-blue-600/80 p-[1px] hover:border-primary/40 transition-all active:scale-95 shadow-lg group"
                            >
                                <div className="h-full w-full rounded-[11px] bg-[#0c1222] flex items-center justify-center overflow-hidden">
                                    <div className="size-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs group-hover:bg-primary group-hover:text-black transition-colors">
                                        {user?.email?.substring(0, 2).toUpperCase()}
                                    </div>
                                </div>
                            </button>

                            {/* Dropdown Refined */}
                            {isProfileOpen && (
                                <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl border border-white/10 bg-[#161b2c] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right backdrop-blur-2xl">
                                    <div className="p-4 border-b border-white/5 bg-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold">
                                                {user?.email?.substring(0, 1).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-white truncate">Dive Center Owner</p>
                                                <p className="text-[10px] text-white/40 truncate">{user?.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-2 space-y-1">
                                        <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 rounded-xl transition-colors text-left">
                                            <User className="size-4" /> Account Settings
                                        </button>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-400/10 rounded-xl transition-colors text-left"
                                        >
                                            <LogOut className="size-4" /> Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main Content Area (Fluid Spacing) */}
                <main className="flex-1 overflow-y-auto w-full relative">
                    <div className="px-4 md:px-6 lg:px-10 py-10 md:py-14 lg:py-16 max-w-7xl mx-auto w-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    )
}
