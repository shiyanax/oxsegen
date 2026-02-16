import { useState } from 'react'
import { Link } from 'react-router-dom'
import { OceanCard, OceanInput, OceanButton, OceanLabel } from '../../components/ocean'
import { Alert, AlertDescription } from '../../components/ui/alert'
import { Lock, Mail, Eye, EyeOff } from 'lucide-react'

interface LoginViewProps {
    onLogin: (email: string, password: string) => Promise<void>;
    isLoading: boolean;
    error: string | null;
}

export function LoginView({ onLogin, isLoading, error }: LoginViewProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        onLogin(email, password)
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 relative font-sans">
            <div className="w-full max-w-md relative z-10">
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <OceanCard className="p-6 md:p-8 border-white/10 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                        <div className="mb-8 text-center">
                            <h1 className="text-2xl font-semibold tracking-tight text-white mb-2">Welcome Back</h1>
                            <p className="text-sm text-foreground/70">
                                Enter your credentials to access your account.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <OceanLabel htmlFor="email" className="text-xs md:text-sm font-medium tracking-wide text-foreground/70">Email</OceanLabel>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-3.5 h-5 w-5 text-white/30 group-focus-within:text-primary transition-colors" />
                                    <OceanInput
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <OceanLabel htmlFor="password" title="Password" className="text-xs md:text-sm font-medium tracking-wide text-foreground/70">Password</OceanLabel>
                                    <Link to="/forgot-password" className="text-xs text-primary hover:text-primary/80 transition-colors">Forgot password?</Link>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-white/30 group-focus-within:text-primary transition-colors" />
                                    <OceanInput
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className="pl-10 pr-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                                    <AlertDescription className="text-xs">{error}</AlertDescription>
                                </Alert>
                            )}

                            <OceanButton type="submit" variant="primary" className="w-full h-11 text-sm font-semibold tracking-wide shadow-[0_0_20px_rgba(0,166,215,0.2)]" isLoading={isLoading}>
                                Log in
                            </OceanButton>

                            <div className="mt-6 text-center text-xs text-white/50">
                                Don't have an account?{' '}
                                <Link to="/signup" className="text-primary hover:text-primary/80 transition-colors font-medium">
                                    Sign up
                                </Link>
                            </div>
                        </form>
                    </OceanCard>
                </div>
            </div>
        </div>
    )
}
