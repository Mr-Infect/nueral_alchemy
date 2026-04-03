"""
FastAPI WebSocket Server - Mission Control Backend
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Set
import asyncio
import json

from engine import InferenceEngine
from telemetry import SystemProbe, TelemetryPacket

app = FastAPI(title="Neural Observability Platform")

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
engine = InferenceEngine(model_name="gpt2", device="cpu")
system_probe = SystemProbe()
active_connections: Set[WebSocket] = set()
is_generating = False


@app.on_event("startup")
async def startup():
    """Initialize model on server start"""
    print("🚀 Initializing Neural Observability Platform...")
    engine.load_model()
    print("✅ Backend ready")


@app.websocket("/ws/telemetry")
async def telemetry_endpoint(websocket: WebSocket):
    """Main telemetry WebSocket endpoint"""
    await websocket.accept()
    active_connections.add(websocket)
    
    try:
        # Send initial status
        await websocket.send_json(
            TelemetryPacket(
                type="status",
                payload={"state": "connected", "model": engine.model_name}
            ).dict()
        )
        
        while True:
            # Receive commands from frontend
            data = await websocket.receive_json()
            command = data.get("command")
            
            if command == "start":
                await handle_start_inference(websocket, data)
            elif command == "stop":
                global is_generating
                is_generating = False
            elif command == "nudge":
                layer = data.get("layer")
                scale = data.get("scale", 1.0)
                if layer is not None:
                    engine.set_intervention(int(layer), float(scale))
            elif command == "clear_nudges":
                engine.clear_interventions()
            elif command == "ping":
                await websocket.send_json({"type": "pong"})
                
    except WebSocketDisconnect:
        active_connections.remove(websocket)
        print("Client disconnected")


async def handle_start_inference(websocket: WebSocket, data: dict):
    """Handle inference start command"""
    global is_generating
    
    if is_generating:
        await websocket.send_json(
            TelemetryPacket(type="error", payload={"message": "Already generating"}).dict()
        )
        return
        
    is_generating = True
    prompt = data.get("prompt", "The future of AI is")
    max_tokens = data.get("max_tokens", 50)
    temperature = data.get("temperature", 0.7)
    
    # Send start signal
    await websocket.send_json(
        TelemetryPacket(type="status", payload={"state": "generating"}).dict()
    )
    
    # Define callback for streaming telemetry
    async def telemetry_callback(packet: dict):
        print(f"📦 Callback triggered for token: {packet.get('token', {}).get('text')}")
        if not is_generating:
            return
            
        # Capture system metrics
        metrics = system_probe.capture()
        
        # Merge token data with system metrics
        enhanced_packet = TelemetryPacket(
            type="token",
            payload={
                **packet,
                "system": metrics.dict()
            }
        )
        
        # Broadcast to all connected clients
        await broadcast(enhanced_packet.dict())
        
        # Small delay to prevent overwhelming the client
        await asyncio.sleep(0.01)
    
    # Run inference in thread pool to avoid blocking
    loop = asyncio.get_running_loop()
    
    def sync_generate():
        return engine.generate_with_telemetry(
            prompt=prompt,
            max_tokens=max_tokens,
            temperature=temperature,
            callback=lambda pkt: asyncio.run_coroutine_threadsafe(telemetry_callback(pkt), loop)
        )
    
    try:
        # Execute in background
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, sync_generate)
        
        # Send completion signal
        await websocket.send_json(
            TelemetryPacket(type="status", payload={"state": "complete"}).dict()
        )
    except Exception as e:
        await websocket.send_json(
            TelemetryPacket(type="error", payload={"message": str(e)}).dict()
        )
    finally:
        is_generating = False


async def broadcast(message: dict):
    """Broadcast message to all connected clients"""
    if not active_connections:
        return
        
    disconnected = set()
    for connection in active_connections:
        try:
            # Explicitly check if message is a dict and send
            await connection.send_json(message)
        except Exception as e:
            print(f"📡 Broadcast Error to {connection.client}: {e}")
            disconnected.add(connection)
    
    # Clean up dead connections
    active_connections.difference_update(disconnected)


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model": engine.model_name,
        "connections": len(active_connections)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
