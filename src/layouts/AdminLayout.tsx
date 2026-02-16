
import { useState, useRef, useEffect } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import { authService } from '../lib/supabase/auth'
import {
    ShieldCheck,
    Building2,
    Settings,
    PieChart,
    LogOut,
    Menu,
    X,
    ChevronDown,
    User
} from 'lucide-react'
import { toastSuccess, toastError } from '../components/ui/Toast'
import logo from '../assets/logo.svg'

export function AdminLayout() {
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

    const menuItems = [
        { label: 'Overview', icon: PieChart, path: '/admin' },
        { label: 'Tenants', icon: Building2, path: '/admin/tenants' },
        { label: 'Approvals', icon: ShieldCheck, path: '/admin/approvals' },
        { label: 'Admin Settings', icon: Settings, path: '/admin/settings' },
    ]

    const getPageTitle = () => {
        const current = menuItems.find(item => location.pathname.startsWith(item.path) && item.path !== '/admin')
        if (location.pathname === '/admin') return 'Overview'
        return current ? current.label : 'Dashboard'
    }

    // Unified background color consistent with OceanBackground base
    const bgColor = "bg-[#0c1222]"

    return (
        <div className={`flex h-screen ${bgColor} text-white font-sans overflow-hidden`}>

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-in fade-in duration-200"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar (Fixed width on Desktop, Slide-over on Mobile) */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 w-72 ${bgColor} border-r border-white/5 flex flex-col transition-transform duration-300 ease-out lg:static lg:translate-x-0
                    ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
                `}
            >
                {/* Sidebar Header */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-white/5">
                    <Link to="/admin" className="flex items-center gap-2">
                        <img src={logo} alt="Oxsegen" className="h-5 w-auto" />
                    </Link>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="lg:hidden p-2 text-white/50 hover:text-white transition-colors"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
                    <div className="px-3 mb-2">
                        <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Menu</p>
                    </div>
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
                        return (
                            <Link
                                key={item.label}
                                to={item.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`
                                    flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                                    ${isActive
                                        ? 'bg-primary/10 text-primary font-medium border border-primary/20'
                                        : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                                    }
                                `}
                            >
                                <item.icon className={`size-4 ${isActive ? 'text-primary' : 'text-white/40 group-hover:text-white'}`} />
                                <span className="text-sm">{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>

                {/* Sidebar Footer (Version/Copyright) */}
                <div className="p-6 border-t border-white/5">
                    <p className="text-[10px] text-white/20 text-center">Oxsegen Admin v1.0.0</p>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col min-w-0 ${bgColor}`}>

                {/* Top Header */}
                <header className={`h-16 border-b border-white/5 ${bgColor} sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8`}>

                    {/* Left: Mobile Menu Toggle & Title */}
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden p-2 -ml-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            onClick={() => setIsMobileMenuOpen(true)}
                        >
                            <Menu className="size-5" />
                        </button>

                        {/* Page Title (Breadcrumb-ish) */}
                        <div className="flex items-center gap-2">
                            <span className="hidden md:inline text-white/40 text-sm font-medium">Oxsegen</span>
                            <span className="hidden md:inline text-white/20 text-sm">/</span>
                            <span className="text-white font-semibold text-base md:text-sm tracking-tight">{getPageTitle()}</span>
                        </div>
                    </div>

                    {/* Right: User Profile Dropdown */}
                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center gap-3 p-1.5 pl-3 pr-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all group"
                        >
                            <div className="hidden md:block text-right mr-1">
                                <p className="text-xs font-medium text-white group-hover:text-primary transition-colors">Administrator</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg ring-2 ring-black/50">
                                <User className="size-4" />
                            </div>
                            <ChevronDown className={`size-3 text-white/50 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {isProfileOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-white/10 bg-[#1a202e] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                <div className="p-4 border-b border-white/5 bg-white/5">
                                    <p className="text-sm font-medium text-white truncate">Signed in as</p>
                                    <p className="text-xs text-white/50 truncate mt-0.5">{user?.email}</p>
                                </div>
                                <div className="p-1">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors"
                                    >
                                        <LogOut className="size-4" />
                                        Sign out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                {/* Scrollable Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 relative">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
