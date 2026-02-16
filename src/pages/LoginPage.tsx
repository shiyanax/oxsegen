import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../lib/supabase/auth'
import { LoginView } from '../views/auth/LoginView'

export function LoginPage() {
    // const { role } = useParams<{ role: string }>()
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleLogin = async (email: string, password: string) => {
        setIsLoading(true)
        setError(null)

        // Block specific common error paths if needed, or just let Supabase handle it
        try {
            await authService.signInWithEmailPassword({ email, password })

            // Redirect based on role or just to /app
            // In v1 it was: navigate(result.redirect)
            // Here we can default to /app for now, or check profile
            navigate('/app')
        } catch (err: any) {
            setError(err.message || 'Authentication failed')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <LoginView
            onLogin={handleLogin}
            isLoading={isLoading}
            error={error}
        />
    )
}

