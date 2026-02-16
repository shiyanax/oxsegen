import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Anchor } from 'lucide-react'

export function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
            <div className="size-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10">
                <Anchor className="size-12 text-primary" />
            </div>
            <h1 className="text-6xl font-bold mb-4">404</h1>
            <h2 className="text-2xl font-semibold mb-6">Lost at Sea</h2>
            <p className="text-foreground/60 max-w-sm mb-10 leading-relaxed">
                The page you're looking for has drifted away or never existed. Let's get you back to shore.
            </p>
            <Link to="/">
                <Button size="lg">Return Home</Button>
            </Link>
        </div>
    )
}
