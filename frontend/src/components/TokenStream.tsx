import { useTelemetry } from '../context/TelemetryContext';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Sparkles, Zap, Binary, ChevronRight } from 'lucide-react';

export const TokenStream = () => {
    const { packets } = useTelemetry();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [hoveredToken, setHoveredToken] = useState<number | null>(null);

    // Filter tokens
    const tokens = packets
        .filter(p => p.type === 'token')
        .map(p => ({
            text: p.payload.token.text,
            prob: p.payload.token.prob,
            topK: p.payload.top_k,
            step: p.payload.step,
            metrics: p.payload.metrics
        }));

    const latestToken = tokens[tokens.length - 1];
    const fullText = tokens.map(t => t.text).join('');

    // Auto-scroll for text stream
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [fullText]);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col h-full min-h-[450px]"
        >
            {/* Minimal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-primary-400" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Neural Output Stream</h3>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500 uppercase tracking-tighter">
                    <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-accent-amber" /> Live Link</span>
                    <span className="flex items-center gap-1.5"><Binary className="w-3 h-3" /> {tokens.length} Tokens</span>
                </div>
            </div>

            {/* Main Content Area: 2 Columns */}
            <div className="flex flex-1 overflow-hidden">

                {/* Left: Token Text Stream (70%) */}
                <div className="flex-[7] p-8 overflow-y-auto custom-scrollbar bg-black/20" ref={scrollRef}>
                    {tokens.length === 0 ? (
                        <div className="h-full flex items-center justify-center">
                            <motion.div
                                animate={{ opacity: [0.3, 0.6, 0.3] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-gray-600 font-mono text-sm tracking-widest uppercase"
                            >
                                [ Waiting for Initial Sequence ]
                            </motion.div>
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto">
                            <p className="text-gray-100 leading-[1.8] font-mono text-lg transition-all duration-300">
                                {tokens.map((t, i) => (
                                    <span
                                        key={i}
                                        className={`transition-colors duration-200 ${hoveredToken === t.step ? 'text-blue-400 bg-blue-500/10' : ''}`}
                                        onMouseEnter={() => setHoveredToken(t.step)}
                                        onMouseLeave={() => setHoveredToken(null)}
                                    >
                                        {t.text}
                                    </span>
                                ))}
                                <motion.span
                                    animate={{ opacity: [1, 0] }}
                                    transition={{ duration: 0.8, repeat: Infinity }}
                                    className="inline-block w-2.5 h-6 bg-primary-500 align-middle ml-1 shadow-[0_0_10px_#3b82f6]"
                                />
                            </p>
                        </div>
                    )}
                </div>

                {/* Right: Live Analysis Sidebar (30%) */}
                <div className="flex-[3] border-l border-white/5 bg-black/40 flex flex-col p-6 space-y-6 overflow-y-auto">

                    {/* Box 1: Current Intelligence */}
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            Analysis Hub <ChevronRight className="w-3 h-3" />
                        </h4>

                        <div className="glass rounded-xl p-4 space-y-4 border-white/5">
                            {!latestToken ? (
                                <div className="text-[10px] text-gray-600 font-mono">Standby for data...</div>
                            ) : (
                                <>
                                    <div className="flex justify-between items-end border-b border-white/5 pb-3">
                                        <div>
                                            <div className="text-[9px] text-gray-500 uppercase mb-1">Active Token</div>
                                            <div className="text-xl font-bold text-white font-mono leading-none">
                                                "{latestToken.text.replace(/\n/g, '↵')}"
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[9px] text-gray-500 uppercase mb-1">Confidence</div>
                                            <div className="text-lg font-bold text-accent-emerald font-mono leading-none">
                                                {(latestToken.prob * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg">
                                            <div className="text-[8px] text-gray-500 uppercase mb-0.5 font-bold">Entropy</div>
                                            <div className="text-xs font-mono text-purple-400">{latestToken.metrics?.entropy.toFixed(3) || '0.000'}</div>
                                        </div>
                                        <div className="p-2 bg-white/5 rounded-lg">
                                            <div className="text-[8px] text-gray-500 uppercase mb-0.5 font-bold">Surprisal</div>
                                            <div className="text-xs font-mono text-cyan-400">{latestToken.metrics?.surprisal.toFixed(2) || '0.00'}</div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Box 2: Prediction Landscape */}
                    <div className="flex-1 space-y-4 overflow-hidden flex flex-col">
                        <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            Predictive Alternatives <Sparkles className="w-3 h-3" />
                        </h4>

                        <div className="flex-1 glass rounded-xl overflow-hidden border-white/5 flex flex-col">
                            <div className="p-3 bg-white/[0.03] border-b border-white/5 flex justify-between text-[9px] font-bold uppercase text-gray-500">
                                <span>Token</span>
                                <span>Probability</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
                                {!latestToken?.topK ? (
                                    <div className="text-[10px] text-gray-600 font-mono italic">No prediction buffer...</div>
                                ) : (
                                    latestToken.topK.slice(0, 10).map((alt: any, i: number) => (
                                        <div key={i} className="flex items-center justify-between group">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] text-gray-600 font-mono">#{i + 1}</span>
                                                <span className="text-xs font-mono text-gray-300 group-hover:text-white transition-colors">
                                                    "{alt.token.replace(/\n/g, '↵')}"
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary-500/50"
                                                        style={{ width: `${alt.prob * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-bold font-mono text-primary-400/80">
                                                    {(alt.prob * 100).toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </motion.div>
    );
};
