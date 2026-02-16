import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { session, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-ocean-900">
                <div className="relative">
                    <div className="size-12 border-4 border-white/5 border-t-primary rounded-full animate-spin" />
                </div>
            </div>
        )
    }

    if (!session) {
        // Redirect to login if not authenticated
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    return <>{children}</>
}

