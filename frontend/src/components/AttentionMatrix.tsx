import { useRef, useEffect } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { motion } from 'framer-motion';

export const AttentionMatrix = () => {
    const { packets } = useTelemetry();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Filter packets that have attention data
    const tokensWithAttention = packets.filter(p => p.type === 'token' && p.payload.attention && p.payload.attention.length > 0);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [tokensWithAttention.length]);

    if (tokensWithAttention.length === 0) {
        return (
            <div className="glass-strong rounded-2xl p-6 shadow-premium h-[300px] flex items-center justify-center text-gray-500 font-mono text-sm">
                Waiting for attention data...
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
                    <span className="w-2 h-2 rounded-full bg-accent-purple animate-pulse" />
                    Attention Heatmap
                </h3>
                <span className="text-xs text-gray-400 font-mono uppercase tracking-wider">Layer 11 / Avg Head</span>
            </div>

            <div
                ref={scrollRef}
                className="h-[240px] overflow-y-auto pr-2 custom-scrollbar space-y-1"
            >
                {tokensWithAttention.map((packet, rowIdx) => {
                    const tokenText = packet.payload.token?.text || '';
                    const attentionData = packet.payload.attention || [];

                    return (
                        <div key={packet.payload.step} className="flex items-center gap-2">
                            {/* Token Label */}
                            <div className="w-16 text-right text-xs font-mono text-gray-400 truncate shrink-0">
                                {tokenText.replace(/\n/g, '↵')}
                            </div>

                            {/* Heatmap Row */}
                            <div className="flex-1 flex gap-0.5 h-6">
                                {attentionData.map((score: number, colIdx: number) => {
                                    // Calculate color intensity (purple gradient)
                                    // Score is 0-1 (usually much smaller for long seq, but let's normalize visually)
                                    // Standard attention is 1/N. High attention is > 0.1 usually.
                                    // Let's simplify: opacity = score * 5 (clamped to 1)
                                    const intensity = Math.min(score * 8, 1);
                                    const color = `rgba(168, 85, 247, ${intensity})`; // accent-purple

                                    return (
                                        <div
                                            key={colIdx}
                                            className="h-full rounded-sm hover:ring-1 hover:ring-white/50 transition-all cursor-crosshair group relative"
                                            style={{
                                                backgroundColor: color,
                                                width: `${Math.max(100 / (attentionData.length), 4)}%`,
                                                maxWidth: '24px',
                                                minWidth: '4px'
                                            }}
                                        >
                                            {/* Tooltip */}
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                                                <div className="bg-gray-900/90 text-white text-[10px] py-1 px-2 rounded border border-white/10 whitespace-nowrap shadow-xl">
                                                    {score.toFixed(4)}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="mt-3 flex items-center justify-end gap-2 text-[10px] text-gray-500 font-mono">
                <span>Low</span>
                <div className="w-16 h-1 bg-gradient-to-r from-transparent to-accent-purple rounded-full" />
                <span>High Attention</span>
            </div>
        </motion.div>
    );
};
