import { useTelemetry } from '../context/TelemetryContext';
import { Activity, Cpu, TrendingUp, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export const MetricsPanel = () => {
    const { packets } = useTelemetry();

    // Get latest token packet with metrics
    const latestTokenPacket = packets.filter(p => p.type === 'token' && p.payload.metrics).pop();
    const metrics = latestTokenPacket?.payload.metrics as any;

    const entropy = metrics?.entropy !== undefined ? metrics.entropy.toFixed(2) : 'N/A';
    const stability = metrics?.feature_stability !== undefined ? (metrics.feature_stability * 100).toFixed(1) + '%' : 'N/A';
    const norm = metrics?.activation_norm !== undefined ? metrics.activation_norm.toFixed(1) : 'N/A';
    const latency = metrics?.latency_ms !== undefined ? metrics.latency_ms.toFixed(1) + 'ms' : 'N/A';
    const sink = metrics?.attention_sink !== undefined ? (metrics.attention_sink * 100).toFixed(1) + '%' : 'N/A';
    const surprisal = metrics?.surprisal !== undefined ? metrics.surprisal.toFixed(2) : 'N/A';

    return (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 h-full">
            <MetricCard
                icon={<Activity className="w-5 h-5" />}
                label="Entropy"
                value={entropy}
                unit=""
                color="from-pink-500 to-rose-500"
                delay={0}
                trend="Uncertainty"
            />
            <MetricCard
                icon={<Zap className="w-5 h-5" />}
                label="Stability"
                value={stability}
                unit=""
                color="from-emerald-500 to-teal-500"
                delay={0.1}
                trend="Feature Cosine"
            />
            <MetricCard
                icon={<Cpu className="w-5 h-5" />}
                label="Surprisal"
                value={surprisal}
                unit=""
                color="from-amber-500 to-orange-500"
                delay={0.2}
                trend="-Log(Prob)"
            />
            <MetricCard
                icon={<TrendingUp className="w-5 h-5" />}
                label="Act. Norm"
                value={norm}
                unit=""
                color="from-purple-500 to-indigo-500"
                delay={0.3}
                trend="Layer Intensity"
            />
            <MetricCard
                icon={<Activity className="w-5 h-5" />}
                label="Attn Sink"
                value={sink}
                unit=""
                color="from-cyan-500 to-blue-500"
                delay={0.4}
                trend="Token 0 Attn"
            />
            <MetricCard
                icon={<Cpu className="w-5 h-5" />}
                label="Step Latency"
                value={latency}
                unit=""
                color="from-blue-600 to-indigo-600"
                delay={0.5}
                trend="Cycle Time"
            />
        </div>
    );
};

interface MetricCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    unit: string;
    color: string;
    delay: number;
    trend?: string;
}

const MetricCard = ({ icon, label, value, unit, color, delay, trend }: MetricCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay }}
            className="glass-strong rounded-2xl p-4 shadow-premium hover:shadow-glow-sm transition-all group flex flex-col justify-between h-full min-h-[100px]"
        >
            <div className="flex items-start justify-between mb-2">
                <div className={`p-2 bg-gradient-to-br ${color} rounded-lg shadow-lg`}>
                    <div className="text-white">
                        {icon}
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {label}
                    </div>
                    {trend && (
                        <div className="text-[10px] text-gray-500">
                            {trend}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-baseline gap-1 mt-auto">
                <motion.div
                    key={value}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    className={`text-2xl font-bold bg-gradient-to-br ${color} bg-clip-text text-transparent truncate`}
                >
                    {value}
                </motion.div>
                <div className="text-xs font-semibold text-gray-500">
                    {unit}
                </div>
            </div>

            {/* Mini Sparkline Bar */}
            <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden w-full">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    className={`h-full bg-gradient-to-r ${color} opacity-40`}
                />
            </div>
        </motion.div>
    );
};
