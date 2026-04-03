import { useTelemetry } from '../context/TelemetryContext';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { motion } from 'framer-motion';
import { Timer, TrendingDown, TrendingUp } from 'lucide-react';

export const LatencyChart = () => {
    const { packets } = useTelemetry();

    // Extract latency data
    const latencyData = packets
        .filter(p => p.type === 'token' && p.payload.metrics?.latency_ms)
        .map(p => ({
            step: p.payload.step,
            latency: p.payload.metrics.latency_ms,
        }))
        .slice(-50); // Keep last 50 points

    // Calculate stats
    const latencies = latencyData.map(d => d.latency);
    const avgLatency = latencies.length > 0
        ? latencies.reduce((a, b) => a + b, 0) / latencies.length
        : 0;
    const maxLatency = latencies.length > 0 ? Math.max(...latencies) : 0;
    const minLatency = latencies.length > 0 ? Math.min(...latencies) : 0;

    // Trend calculation (last 10 vs previous 10)
    const recent = latencies.slice(-10);
    const previous = latencies.slice(-20, -10);
    const recentAvg = recent.length > 0 ? recent.reduce((a, b) => a + b, 0) / recent.length : 0;
    const previousAvg = previous.length > 0 ? previous.reduce((a, b) => a + b, 0) / previous.length : 0;
    const trend = recentAvg - previousAvg;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-strong rounded-2xl p-6 shadow-premium"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-accent-cyan to-primary-500 rounded-lg">
                        <Timer className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white font-display">
                            Performance Metrics
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Token generation latency
                        </p>
                    </div>
                </div>

                {/* Trend Indicator */}
                {latencies.length > 10 && (
                    <div className={`flex items-center gap-2 px-3 py-1.5 glass rounded-lg ${trend < 0 ? 'text-accent-emerald' : 'text-accent-amber'
                        }`}>
                        {trend < 0 ? (
                            <TrendingDown className="w-4 h-4" />
                        ) : (
                            <TrendingUp className="w-4 h-4" />
                        )}
                        <span className="text-sm font-bold font-mono">
                            {Math.abs(trend).toFixed(1)}ms
                        </span>
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                <StatBox label="Average" value={avgLatency.toFixed(1)} unit="ms" color="text-primary-400" />
                <StatBox label="Min" value={minLatency.toFixed(1)} unit="ms" color="text-accent-emerald" />
                <StatBox label="Max" value={maxLatency.toFixed(1)} unit="ms" color="text-accent-amber" />
            </div>

            {/* Chart */}
            {latencyData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-gray-500 italic glass rounded-xl">
                    <div className="text-center">
                        <Timer className="w-10 h-10 mx-auto mb-3 opacity-50" />
                        <p>No performance data yet</p>
                        <p className="text-xs text-gray-600 mt-1">Start inference to see metrics</p>
                    </div>
                </div>
            ) : (
                <div className="glass rounded-xl p-4">
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={latencyData}>
                            <defs>
                                <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis
                                dataKey="step"
                                stroke="#6b7280"
                                style={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }}
                                tickLine={false}
                            />
                            <YAxis
                                stroke="#6b7280"
                                style={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }}
                                tickLine={false}
                                label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', style: { fill: '#6b7280', fontSize: '11px' } }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    borderRadius: '12px',
                                    backdropFilter: 'blur(20px)',
                                    padding: '12px',
                                    fontFamily: 'JetBrains Mono'
                                }}
                                labelStyle={{ color: '#9ca3af', fontSize: '11px', marginBottom: '4px' }}
                                itemStyle={{ color: '#3b82f6', fontSize: '13px', fontWeight: 'bold' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="latency"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                fill="url(#latencyGradient)"
                                animationDuration={300}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </motion.div>
    );
};

interface StatBoxProps {
    label: string;
    value: string;
    unit: string;
    color: string;
}

const StatBox = ({ label, value, unit, color }: StatBoxProps) => {
    return (
        <div className="glass rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400 mb-1 uppercase tracking-wider font-semibold">
                {label}
            </div>
            <div className="flex items-baseline justify-center gap-1">
                <span className={`text-2xl font-bold ${color} font-mono`}>
                    {value}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                    {unit}
                </span>
            </div>
        </div>
    );
};
