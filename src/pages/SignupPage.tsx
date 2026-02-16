import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../lib/supabase/auth'
import { SignupView } from '../views/auth/SignupView'
import { toast } from 'react-hot-toast'

export function SignupPage() {
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSignup = async (email: string, password: string) => {
        setIsLoading(true)
        setError(null)

        try {
            const { user, session } = await authService.signUpWithEmailPassword({
                email,
                password,
                options: {
                    // Optional: redirect to specific page after email confirmation if needed
                    // emailRedirectTo: `${window.location.origin}/app`
                }
            })

            if (user && !session) {
                // Email confirmation required case
                toast.success("Account created! Please check your email to confirm.")
                navigate('/login')
            } else if (session) {
                // Auto-login case
                toast.success("Account created successfully!")
                navigate('/onboarding/create-center')
            }
        } catch (err: any) {
            setError(err.message || 'Registration failed')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <SignupView
            onSignup={handleSignup}
            isLoading={isLoading}
            error={error}
        />
    )
}
