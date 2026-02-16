
export function LandingPage() {
    return (
        <div className="min-h-screen text-white overflow-hidden relative font-sans selection:bg-primary/30 selection:text-white">
            {/* Background Layer is provided by PublicLayout */}

            {/* Main Content */}
            <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] md:min-h-[calc(100vh-6rem)] px-4 md:px-6 text-center max-w-6xl mx-auto pt-12 md:pt-24 pb-12 md:pb-0">

                <div className="flex-1 flex flex-col items-center justify-center w-full">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] uppercase tracking-widest font-bold mb-6 md:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-[0_0_15px_-5px_rgba(0,166,215,0.4)]">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        System V2.0 Online
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100 drop-shadow-2xl px-2">
                        The Operating System <br className="hidden md:block" />
                        <span className="text-white/60 block md:inline mt-2 md:mt-0">for the Ocean.</span>
                    </h1>

                    {/* Subline */}
                    <p className="text-sm md:text-lg lg:text-xl text-foreground/70 max-w-xl md:max-w-2xl mx-auto mb-8 md:mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200 px-4">
                        Advanced telemetry, dive site management, and biological data aggregation for the modern marine enterprise.
                    </p>


                </div>


            </main>
        </div>
    )
}
