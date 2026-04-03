"""
System telemetry and monitoring
"""
import psutil
import time
from typing import Dict
from pydantic import BaseModel


class SystemMetrics(BaseModel):
    """System resource snapshot"""
    cpu_percent: float
    ram_usage_mb: float
    ram_percent: float
    timestamp: float


class SystemProbe:
    """Lightweight system monitor using psutil"""
    
    def __init__(self):
        self.process = psutil.Process()
        
    def capture(self) -> SystemMetrics:
        """Capture current system state"""
        cpu = self.process.cpu_percent(interval=0.01)
        mem_info = self.process.memory_info()
        mem_percent = self.process.memory_percent()
        
        return SystemMetrics(
            cpu_percent=cpu,
            ram_usage_mb=mem_info.rss / (1024 * 1024),  # Convert to MB
            ram_percent=mem_percent,
            timestamp=time.time()
        )


class TelemetryPacket(BaseModel):
    """Unified telemetry structure for WebSocket streaming"""
    type: str  # "token" | "metric" | "attention" | "status"
    payload: Dict
    timestamp: float = None
    
    def __init__(self, **data):
        if data.get('timestamp') is None:
            data['timestamp'] = time.time()
        super().__init__(**data)
