import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { motion } from 'framer-motion';
import { Sliders, Zap, ShieldAlert, Sparkles } from 'lucide-react';

export const CausalEngine = () => {
    const { sendCommand, connected } = useTelemetry();
    const [nudges, setNudges] = useState<{ [key: number]: number }>({
        2: 1.0,
        6: 1.0,
        10: 1.0
    });

    const handleNudge = (layer: number, val: number) => {
        setNudges(prev => ({ ...prev, [layer]: val }));
        sendCommand('nudge', { layer, scale: val });
    };

    const resetNudges = () => {
        setNudges({ 2: 1.0, 6: 1.0, 10: 1.0 });
        sendCommand('clear_nudges');
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg shadow-glow-sm">
                        <Sliders className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-white">
                            Causal Intervention
                        </h3>
                        <p className="text-[10px] text-gray-500 font-mono">
                            Live Activation Steering
                        </p>
                    </div>
                </div>
                <button
                    onClick={resetNudges}
                    className="text-[9px] font-black uppercase tracking-tighter text-orange-500 hover:text-orange-400 transition-colors"
                >
                    Reset All
                </button>
            </div>

            <div className="space-y-4">
                {[2, 6, 10].map((layer) => (
                    <div key={layer} className="glass rounded-xl p-4 border border-white/5 group hover:border-orange-500/20 transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Zap className="w-3 h-3 text-orange-500" />
                                <span className="text-[10px] font-bold text-gray-300">Layer {layer} Nudge</span>
                            </div>
                            <span className="text-[10px] font-mono text-orange-400">
                                {nudges[layer].toFixed(2)}x
                            </span>
                        </div>
                        <input
                            type="range"
                            min="0.1"
                            max="3.0"
                            step="0.1"
                            value={nudges[layer]}
                            onChange={(e) => handleNudge(layer, parseFloat(e.target.value))}
                            disabled={!connected}
                            className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-orange-500"
                        />
                        <div className="flex justify-between mt-2">
                            <span className="text-[8px] text-gray-600 uppercase">Dampen</span>
                            <span className="text-[8px] text-gray-600 uppercase">Amplify</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-4 bg-orange-500/5 rounded-xl border border-orange-500/10 flex items-start gap-3">
                <ShieldAlert className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                <p className="text-[9px] text-orange-500/80 leading-relaxed font-medium">
                    <span className="font-black">WARNING:</span> Manipulating mid-layer activations may induce token degeneration or model hallwaying. Use with caution.
                </p>
            </div>
        </div>
    );
};
