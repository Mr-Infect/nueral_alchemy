import { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { ReactNode } from 'react';

interface TelemetryPacket {
    type: 'token' | 'metric' | 'attention' | 'status' | 'error';
    payload: {
        step?: number;
        token?: { id: number; text: string; prob: number };
        top_k?: { token: string; prob: number; id: number }[];
        attention?: number[];
        metrics?: {
            latency_ms: number;
            entropy?: number;
            feature_stability?: number;
            activation_norm?: number;
            attention_entropy?: number;
            attention_sink?: number;
            surprisal?: number;
        };
        [key: string]: any;
    };
    timestamp: number;
}

interface TelemetryContextType {
    connected: boolean;
    status: string;
    packets: TelemetryPacket[];
    sendCommand: (command: string, data?: any) => void;
    clearPackets: () => void;
    reconnect: () => void;
}

const TelemetryContext = createContext<TelemetryContextType | null>(null);

export const useTelemetry = () => {
    const context = useContext(TelemetryContext);
    if (!context) {
        throw new Error('useTelemetry must be used within TelemetryProvider');
    }
    return context;
};

interface TelemetryProviderProps {
    children: ReactNode;
    wsUrl?: string;
}

export const TelemetryProvider = ({
    children,
    wsUrl = 'ws://localhost:8000/ws/telemetry'
}: TelemetryProviderProps) => {
    const [connected, setConnected] = useState(false);
    const [status, setStatus] = useState('disconnected');
    const [packets, setPackets] = useState<TelemetryPacket[]>([]);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<number | undefined>(undefined);

    const connect = () => {
        try {
            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log('✅ WebSocket connected');
                setConnected(true);
                setStatus('connected');
            };

            ws.onmessage = (event) => {
                try {
                    const packet: TelemetryPacket = JSON.parse(event.data);

                    if (!packet.type || !packet.payload) {
                        console.warn('⚠️ Received malformed packet:', packet);
                        return;
                    }

                    // Handle status updates
                    if (packet.type === 'status') {
                        setStatus(packet.payload.state || 'unknown');
                    }

                    // Buffer management
                    setPackets(prev => {
                        const newPackets = [...prev, packet];
                        // Keep a reasonable buffer but prevent memory leaks
                        return newPackets.slice(-1000);
                    });
                } catch (err) {
                    console.error('❌ Failed to parse telemetry packet:', err);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            ws.onclose = () => {
                console.log('WebSocket disconnected');
                setConnected(false);
                setStatus('disconnected');

                // Auto-reconnect after 3 seconds
                reconnectTimeoutRef.current = window.setTimeout(() => {
                    console.log('Attempting to reconnect...');
                    connect();
                }, 3000);
            };

            wsRef.current = ws;
        } catch (err) {
            console.error('Failed to create WebSocket:', err);
        }
    };

    const sendCommand = (command: string, data: any = {}) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ command, ...data }));
        } else {
            console.warn('WebSocket not connected');
        }
    };

    const clearPackets = () => {
        setPackets([]);
    };

    const reconnect = () => {
        if (wsRef.current) {
            wsRef.current.close();
        }
        connect();
    };

    useEffect(() => {
        connect();

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [wsUrl]);

    return (
        <TelemetryContext.Provider value={{ connected, status, packets, sendCommand, clearPackets, reconnect }}>
            {children}
        </TelemetryContext.Provider>
    );
};
