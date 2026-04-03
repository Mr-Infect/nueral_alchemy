import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { motion } from 'framer-motion';
import { Activity, Brain, Compass } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const TrajectoryMap = () => {
    const { packets } = useTelemetry();

    // Latest token packet with trajectory
    const latestPacket = packets.filter(p => p.type === 'token' && p.payload.trajectory).pop();
    const trajectory = latestPacket?.payload.trajectory || [];

    return (
        <div className="flex flex-col h-full gap-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-violet-500 to-primary-500 rounded-lg shadow-glow-sm">
                        <Compass className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-white">
                            Thought Trajectory
                        </h3>
                        <p className="text-[10px] text-gray-500 font-mono">
                            Layer-wise Hidden State Evolution
                        </p>
                    </div>
                </div>
                <div className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Live Stream
                </div>
            </div>

            <div className="h-[250px] glass rounded-xl p-4 relative overflow-hidden">
                {trajectory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-3">
                        <Activity className="w-8 h-8 opacity-20" />
                        <p className="text-[10px] uppercase tracking-widest">Awaiting Neural Pulse...</p>
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trajectory}>
                            <defs>
                                <linearGradient id="trajGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                            <XAxis
                                dataKey="layer"
                                stroke="#4b5563"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                                label={{ value: 'Layer depth', position: 'bottom', offset: 0, fill: '#4b5563', fontSize: 10 }}
                            />
                            <YAxis
                                stroke="#4b5563"
                                fontSize={10}
                                tickLine={false}
                                axisLine={false}
                                label={{ value: 'Activation Intensity', angle: -90, position: 'insideLeft', fill: '#4b5563', fontSize: 10 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(8, 8, 8, 0.9)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    fontSize: '10px'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="intensity"
                                stroke="#8b5cf6"
                                fillOpacity={1}
                                fill="url(#trajGradient)"
                                animationDuration={200}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Diagnostic Footer */}
            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 glass rounded-lg border border-white/5">
                    <div className="text-[9px] text-gray-500 uppercase font-black mb-1">Peak Layer</div>
                    <div className="text-xl font-mono text-violet-400">
                        {trajectory.length > 0 ? (trajectory.reduce((prev: any, current: any) => (prev.intensity > current.intensity) ? prev : current) as any).layer : '--'}
                    </div>
                </div>
                <div className="p-3 glass rounded-lg border border-white/5">
                    <div className="text-[9px] text-gray-500 uppercase font-black mb-1">State Variance</div>
                    <div className="text-xl font-mono text-cyan-400">
                        {trajectory.length > 0 ? (trajectory.reduce((acc: number, curr: any) => acc + curr.variance, 0) / trajectory.length).toFixed(3) : '0.000'}
                    </div>
                </div>
            </div>
        </div>
    );
};
