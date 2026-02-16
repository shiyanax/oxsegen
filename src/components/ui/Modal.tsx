import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils/cn'

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    title?: string
    children: React.ReactNode
    className?: string
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [onClose])

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <div
                className={cn(
                    "relative w-full max-w-lg bg-[#0c1222]/95 backdrop-blur-xl border border-white/10 rounded-xl p-6 shadow-2xl animate-in zoom-in-95 duration-200",
                    className
                )}
            >
                <div className="flex items-center justify-between mb-6">
                    {title && <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>}
                    <button
                        onClick={onClose}
                        className="p-1 rounded-xl hover:bg-white/10 transition-all text-white/40 hover:text-white"
                    >
                        <X className="size-5" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    )
}
