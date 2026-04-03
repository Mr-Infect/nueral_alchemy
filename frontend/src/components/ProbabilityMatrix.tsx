import { useRef, useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { motion } from 'framer-motion';

export const ProbabilityMatrix = () => {
    const { packets } = useTelemetry();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Filter packets that have top_k data
    const tokensWithdistribution = packets.filter(p => p.type === 'token' && p.payload.top_k && p.payload.top_k.length > 0);

    // Auto-scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [tokensWithdistribution.length]);

    if (tokensWithdistribution.length === 0) {
        return (
            <div className="glass-strong rounded-2xl p-6 shadow-premium h-[300px] flex items-center justify-center text-gray-500 font-mono text-sm">
                Waiting for probability data...
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-strong rounded-2xl p-6 shadow-premium overflow-hidden"
        >
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse" />
                    Token Probability Matrix
                </h3>
                <span className="text-xs text-gray-400 font-mono uppercase tracking-wider">Top-5 Alternatives</span>
            </div>

            {/* Header Row */}
            <div className="grid grid-cols-6 gap-2 mb-2 text-xs font-mono text-gray-500 uppercase tracking-wider border-b border-white/10 pb-2">
                <div>Step</div>
                <div>Chosen</div>
                <div>Alt 1</div>
                <div>Alt 2</div>
                <div>Alt 3</div>
                <div>Alt 4</div>
            </div>

            <div
                ref={scrollRef}
                className="h-[240px] overflow-y-auto pr-2 custom-scrollbar space-y-1"
            >
                {tokensWithdistribution.map((packet) => {
                    const step = packet.payload.step;
                    const chosen = packet.payload.token;
                    const topK = packet.payload.top_k || []; // list of {token, prob, id}

                    if (!chosen) return null;

                    // The chosen token might not be #1 if we use sampling!
                    // Let's list the top 5 from top_k
                    // And highlight the one that was actually chosen if it's there.

                    return (
                        <div key={step} className="grid grid-cols-6 gap-2 items-center text-xs font-mono hover:bg-white/5 p-1 rounded transition-colors group">
                            {/* Step Index */}
                            <div className="text-gray-500">#{step}</div>

                            {/* Chosen Token (Actual Output) */}
                            <div className="font-bold text-accent-emerald truncate" title={`Prob: ${chosen.prob?.toFixed(4)}`}>
                                {chosen.text.replace(/\n/g, '↵')}
                            </div>

                            {/* Top K Alternatives */}
                            {topK.slice(0, 5).map((alt: any, idx: number) => {
                                const isChosen = alt.id === chosen.id;
                                const intensity = Math.min(alt.prob * 2, 1);

                                return (
                                    <div
                                        key={idx}
                                        className={`truncate px-1.5 py-0.5 rounded relative ${isChosen ? 'ring-1 ring-accent-emerald text-accent-emerald' : 'text-gray-400'}`}
                                        style={{ backgroundColor: `rgba(16, 185, 129, ${intensity * 0.15})` }}
                                        title={`${alt.token}: ${(alt.prob * 100).toFixed(1)}%`}
                                    >
                                        {alt.token.replace(/\n/g, '↵')}

                                        {/* Probability Bar */}
                                        <div
                                            className="absolute bottom-0 left-0 h-[2px] bg-accent-emerald/50"
                                            style={{ width: `${alt.prob * 100}%` }}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};
