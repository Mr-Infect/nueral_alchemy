import asyncio
import websockets
import json
import sys

async def verify_telemetry():
    uri = "ws://localhost:8000/ws/telemetry"
    try:
        async with websockets.connect(uri) as websocket:
            print("Connected to WebSocket")
            greeting = await websocket.recv()
            
            # Send start command
            start_cmd = {
                "command": "start",
                "prompt": "Testing attention",
                "max_tokens": 5,
                "temperature": 0.7
            }
            await websocket.send(json.dumps(start_cmd))
            
            # Listen for first few tokens
            packet_count = 0
            while packet_count < 3:
                response = await websocket.recv()
                data = json.loads(response)
                
                if data["type"] == "token":
                    payload = data["payload"]
                    print(f"\n--- Token {payload['token']['text']} (Step {payload['step']}) ---")
                    
                    # Check Attention
                    if "attention" in payload:
                        attn = payload["attention"]
                        print(f"Attention Data: Type={type(attn)}, Len={len(attn)}")
                        print(f"Sample: {attn[:5]}...")
                    else:
                        print("❌ Missing 'attention' field")
                        
                    # Check Top K
                    if "top_k" in payload:
                        top_k = payload["top_k"]
                        print(f"Top-K Data: Type={type(top_k)}, Len={len(top_k)}")
                        print(f"First Candidate: {top_k[0]}")
                    else:
                        print("❌ Missing 'top_k' field")
                        
                    packet_count += 1
                elif data["type"] == "error":
                    print(f"Error: {data['payload']['message']}")
                    break
                    
            # Stop
            await websocket.send(json.dumps({"command": "stop"}))
            
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(verify_telemetry())
