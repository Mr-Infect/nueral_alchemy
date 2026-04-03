import asyncio
import websockets
import json
import sys

async def verify_deep_metrics():
    uri = "ws://localhost:8000/ws/telemetry"
    try:
        async with websockets.connect(uri) as websocket:
            print("Connected to WebSocket")
            greeting = await websocket.recv()
            
            # Send start command
            start_cmd = {
                "command": "start",
                "prompt": "Deep learning physics",
                "max_tokens": 5,
                "temperature": 0.5
            }
            await websocket.send(json.dumps(start_cmd))
            
            # Listen for tokens
            packet_count = 0
            while packet_count < 3:
                response = await websocket.recv()
                data = json.loads(response)
                
                if data["type"] == "token":
                    payload = data["payload"]
                    print(f"\n--- Token: {payload['token']['text']} ---")
                    
                    # Verify Metrics
                    if "metrics" in payload:
                        m = payload["metrics"]
                        print(f"✅ Entropy: {m.get('entropy', 'N/A')}")
                        print(f"✅ Stability: {m.get('feature_stability', 'N/A')}")
                        print(f"✅ Norm: {m.get('activation_norm', 'N/A')}")
                        
                        if m.get('entropy') is None or m.get('feature_stability') is None:
                            print("❌ Missing critical metrics!")
                    else:
                        print("❌ Missing 'metrics' object")
                        
                    packet_count += 1
                elif data["type"] == "error":
                    print(f"Error: {data['payload']['message']}")
                    break
                    
            # Stop
            await websocket.send(json.dumps({"command": "stop"}))
            
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(verify_deep_metrics())
