import { TelemetryProvider } from './context/TelemetryContext';
import { ControlPanel } from './components/ControlPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { TokenStream } from './components/TokenStream';
import { LatencyChart } from './components/LatencyChart';
import { AttentionMatrix } from './components/AttentionMatrix';
import { ProbabilityMatrix } from './components/ProbabilityMatrix';
import { TrajectoryMap } from './components/TrajectoryMap';
import { CausalEngine } from './components/CausalEngine';
import { Brain, Activity, Zap } from 'lucide-react';

function App() {
    return (
        <TelemetryProvider>
            <div className="min-h-screen w-full bg-[#030303] text-gray-200 font-sans selection:bg-primary-500/30 overflow-x-hidden pb-20">
                {/* Background Decor */}
                <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,_rgba(59,130,246,0.08)_0%,_transparent_50%)] pointer-events-none" />
                <div className="fixed inset-0 -z-10 bg-[url('/grid.svg')] opacity-[0.03] bg-center pointer-events-none" />

                {/* Header */}
                <header className="sticky top-0 z-[200] h-14 border-b border-white/5 bg-black/60 backdrop-blur-md flex items-center justify-between px-8">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 shadow-[0_0_20px_rgba(37,99,235,0.3)]">
                            <Brain className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-sm font-bold tracking-tight text-white uppercase tracking-widest">
                            Neural<span className="text-blue-500">Alchemy</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <Zap className="w-3 h-3 text-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest">Quantum Engine Hub</span>
                        </div>
                    </div>
                </header>

                <main className="max-w-[1750px] mx-auto p-4 md:p-8 space-y-10">
                    {/* Top Row: Global Heartbeat */}
                    <MetricsPanel />

                    {/* Dashboard Layout */}
                    <div className="flex flex-col lg:flex-row gap-8 items-start">

                        {/* Sidebar: Control Module */}
                        <aside className="w-full lg:w-[420px] shrink-0 space-y-8">
                            <ControlPanel />
                            <CausalEngine />
                        </aside>

                        {/* Main Stage: Scientific Observation Area */}
                        <div className="flex-1 w-full space-y-10">

                            {/* Primary Token Hub - REDESIGNED 2-COLUMN VIEW */}
                            <section className="glass-strong rounded-2xl overflow-hidden shadow-premium border border-white/5 ring-1 ring-white/5">
                                <TokenStream />
                            </section>

                            {/* Scientific Visualization Grid */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                {/* Trajectory Map (Important Graph) */}
                                <section className="glass-strong rounded-2xl p-6 shadow-premium border border-white/5">
                                    <TrajectoryMap />
                                </section>

                                {/* Semantic Feature Matrix (Important Graph) */}
                                <section className="glass-strong rounded-2xl p-6 shadow-premium border border-white/5">
                                    <div className="flex items-center gap-3 mb-6">
                                        <Activity className="w-4 h-4 text-blue-400" />
                                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                                            Semantic Distribution Matrix
                                        </h3>
                                    </div>
                                    <div className="h-[300px]">
                                        <ProbabilityMatrix />
                                    </div>
                                </section>
                            </div>

                        </div>
                    </div>

                    {/* Full-Width Scientific Diagnostics Row (50/50 Split) */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
                        <section className="glass-strong rounded-2xl p-8 shadow-premium border border-white/5">
                            <LatencyChart />
                        </section>

                        <section className="glass-strong rounded-2xl p-8 shadow-premium overflow-hidden border border-white/5">
                            <div className="flex items-center gap-3 mb-8">
                                <Brain className="w-4 h-4 text-emerald-400" />
                                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                                    Attention Field Map
                                </h3>
                            </div>
                            <div className="h-[300px] w-full">
                                <AttentionMatrix />
                            </div>
                        </section>
                    </div>

                    <footer className="pt-12 text-center border-t border-white/5">
                        <p className="text-[10px] font-mono tracking-widest text-gray-600 uppercase">
                            Neural Alchemy Architecture • Scientific Observability Pulse • 2026
                        </p>
                    </footer>
                </main>
            </div>
        </TelemetryProvider>
    );
}

export default App;
