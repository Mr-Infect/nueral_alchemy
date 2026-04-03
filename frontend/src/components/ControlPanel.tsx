import { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { Play, Square, Trash2, Zap, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export const ControlPanel = () => {
    const { connected, status, sendCommand, clearPackets, reconnect } = useTelemetry();
    const [prompt, setPrompt] = useState('The future of AI is');
    const [maxTokens, setMaxTokens] = useState(50);
    const [temperature, setTemperature] = useState(0.7);

    const isGenerating = status === 'generating';

    const handleStart = () => {
        sendCommand('start', { prompt, max_tokens: maxTokens, temperature });
    };

    const handleStop = () => {
        sendCommand('stop');
    };

    const handleClear = () => {
        clearPackets();
    };

    const handleReconnect = () => {
        reconnect();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-strong rounded-2xl p-6 shadow-premium relative z-[100]"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-primary-500 to-accent-purple rounded-lg">
                        <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white font-display">
                            Mission Control
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                            <span className="text-xs text-gray-400 font-medium">
                                {connected ? 'Connected' : 'Disconnected'}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {!connected && (
                        <button
                            onClick={handleReconnect}
                            className="text-[10px] uppercase tracking-widest text-blue-400 hover:text-blue-300 font-bold px-2 py-1 rounded bg-blue-500/10 border border-blue-500/20"
                        >
                            Reconnect
                        </button>
                    )}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 glass rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <Settings className="w-5 h-5 text-gray-400" />
                    </motion.button>
                </div>
            </div>

            {/* Prompt Input */}
            <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Prompt
                </label>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={isGenerating}
                    rows={3}
                    className="w-full glass rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed resize-none font-mono text-sm transition-all"
                    placeholder="Enter your prompt..."
                />
            </div>

            {/* Parameters Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                        Max Tokens
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            value={maxTokens}
                            onChange={(e) => setMaxTokens(Number(e.target.value))}
                            disabled={isGenerating}
                            className="w-full glass rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            min={1}
                            max={500}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-mono">
                            / 500
                        </div>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                        Temperature
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            value={temperature}
                            onChange={(e) => setTemperature(Number(e.target.value))}
                            disabled={isGenerating}
                            className="w-full glass rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            min={0}
                            max={2}
                            step={0.1}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-mono">
                            {temperature.toFixed(1)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Control Buttons */}
            <div className="flex gap-3">
                {!isGenerating ? (
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleStart}
                        disabled={!connected}
                        className="flex-1 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:from-gray-700 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all shadow-glow-sm hover:shadow-glow-md flex items-center justify-center gap-2"
                    >
                        <Play className="w-5 h-5" fill="currentColor" />
                        <span>Start Inference</span>
                    </motion.button>
                ) : (
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleStop}
                        className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-glow-sm hover:shadow-glow-md flex items-center justify-center gap-2"
                    >
                        <Square className="w-5 h-5" fill="currentColor" />
                        <span>Stop</span>
                    </motion.button>
                )}

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleClear}
                    className="glass hover:bg-white/10 text-white font-semibold py-4 px-5 rounded-xl transition-all flex items-center justify-center"
                    title="Clear telemetry"
                >
                    <Trash2 className="w-5 h-5" />
                </motion.button>
            </div>

            {/* Status Bar */}
            <div className="mt-5 pt-5 border-t border-white/10">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Status</span>
                    <span className={`font-semibold font-mono ${isGenerating ? 'text-accent-emerald' :
                        connected ? 'text-primary-400' : 'text-gray-500'
                        }`}>
                        {status.toUpperCase()}
                    </span>
                </div>
            </div>
        </motion.div>
    );
};
