import worldMap from '../../assets/world.svg'

export function OceanBackground() {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none">
            {/* 1. Deep Base Gradient - The "Ocean" */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0c1222] via-[#0fa0d7]/10 to-[#0c1222]" />

            {/* 2. World Map Texture - The "Global" Context */}
            <div
                className="absolute inset-0 opacity-20 bg-no-repeat bg-center bg-contain"
                style={{
                    backgroundImage: `url(${worldMap})`,
                    filter: 'brightness(1.5) contrast(1.2) hue-rotate(180deg) opacity(0.8)'
                }}
            />

            {/* 3. Ambient Glows - "Neon" accents */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

            {/* 4. Tech Grid Overlay - Optional */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black_70%,transparent_100%)]" />
        </div>
    )
}
