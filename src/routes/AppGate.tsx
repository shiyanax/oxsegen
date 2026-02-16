import { useEffect, useState } from 'react'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { tenantApi, type ProfileState } from '../lib/api/tenant'
import { Loader2 } from 'lucide-react'

export function AppGate() {
    const [profile, setProfile] = useState<ProfileState | null>(null)
    const [loading, setLoading] = useState(true)
    const location = useLocation()

    useEffect(() => {
        let isMounted = true
        async function fetchProfile() {
            try {
                const data = await tenantApi.getMyProfileState()
                if (isMounted) {
                    setProfile(data)
                    setLoading(false)
                }
            } catch (error) {
                console.error("Failed to fetch profile", error)
                if (isMounted) setLoading(false)
            }
        }
        fetchProfile()
        return () => { isMounted = false }
    }, [])

    if (loading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-background text-primary">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    // 1. Check Auth
    if (!profile?.isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    const path = location.pathname

    // 2. Platform Admin Logic - ADMINS RULE ALL
    if (profile.isPlatformAdmin) {
        // If admin is at root or trying to access regular app onboarding, send to admin dashboard
        if (path === '/' || path.startsWith('/onboarding') || path === '/pending') {
            return <Navigate to="/admin/approvals" replace />
        }
        // Admin gets access to everything else (or restrict as needed)
        // But specifically, if they are under /admin, let them be
        if (path.startsWith('/admin')) {
            return <Outlet />
        }

        // If they try to go to /app (customer view), they might not have a center. 
        // If they don't have a center, we arguably shouldn't let them in /app unless we want them to see "empty" state.
        // For now, let's enforce: Admin -> /admin
        if (path.startsWith('/app')) {
            return <Navigate to="/admin/approvals" replace />
        }

        return <Outlet />
    }

    // 3. Regular User Logic (Not Admin)

    // A) No Dive Center -> Must Onboard
    if (!profile.myDiveCenter) {
        if (!path.startsWith('/onboarding')) {
            return <Navigate to="/onboarding/create-center" replace />
        }
        return <Outlet />
    }

    // B) Pending or Suspended/Rejected Center -> Must wait
    if (['pending', 'suspended', 'rejected'].includes(profile.myDiveCenter.status)) {
        if (path !== '/pending') {
            return <Navigate to="/pending" replace />
        }
        return <Outlet />
    }

    // C) Approved Center -> Must be in App
    if (profile.myDiveCenter.status === 'approved') {
        if (path.startsWith('/admin') || path.startsWith('/onboarding') || path === '/pending') {
            return <Navigate to="/app" replace />
        }
        return <Outlet />
    }

    return <Outlet />
}
