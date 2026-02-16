import React, { useRef, useEffect, useState } from 'react';
import { Trash2, RotateCcw } from 'lucide-react';
import { OceanButton } from './OceanButton';

interface OceanSignaturePadProps {
    onSave: (dataUrl: string) => void;
    onClear?: () => void;
    defaultValue?: string;
    className?: string;
    placeholder?: string;
}

export function OceanSignaturePad({ onSave, onClear, defaultValue, className = '', placeholder = 'Sign here' }: OceanSignaturePadProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isEmpty, setIsEmpty] = useState(true);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Initialize canvas
        const resizeCanvas = () => {
            const rect = canvas.parentElement?.getBoundingClientRect();
            if (rect) {
                canvas.width = rect.width;
                canvas.height = 200;

                // Redraw default value if exists
                if (defaultValue) {
                    const img = new Image();
                    img.onload = () => ctx.drawImage(img, 0, 0);
                    img.src = defaultValue;
                    setIsEmpty(false);
                }
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        return () => window.removeEventListener('resize', resizeCanvas);
    }, [defaultValue]);

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const { x, y } = getCoordinates(e, canvas);
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const { x, y } = getCoordinates(e, canvas);
        ctx.lineTo(x, y);
        ctx.stroke();
        setIsEmpty(false);
    };

    const stopDrawing = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas) {
            onSave(canvas.toDataURL());
        }
    };

    const clear = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setIsEmpty(true);
        onClear?.();
        onSave('');
    };

    const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
        const rect = canvas.getBoundingClientRect();
        let clientX, clientY;

        if ('touches' in e) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    return (
        <div className={`relative flex flex-col gap-2 ${className}`}>
            <div className="relative aspect-[3/1] bg-white/5 border border-primary/20 rounded-xl overflow-hidden cursor-crosshair">
                {isEmpty && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="text-white/20 text-sm font-medium uppercase tracking-widest">{placeholder}</span>
                    </div>
                )}
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-full touch-none"
                    style={{ filter: 'drop-shadow(0 0 8px rgba(0, 166, 215, 0.4))' }}
                />

                <button
                    onClick={clear}
                    type="button"
                    className="absolute bottom-3 right-3 p-2 bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-400 rounded-lg transition-all border border-primary/10 hover:border-red-500/30"
                >
                    <Trash2 className="size-4" />
                </button>
            </div>
            <div className="flex justify-between items-center px-1">
                <span className="text-[10px] text-white/30 uppercase font-black tracking-widest">Digital Signature Required</span>
                <span className="text-[10px] text-white/20">Sign on screen</span>
            </div>
        </div>
    );
}
