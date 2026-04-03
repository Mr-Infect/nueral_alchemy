# 🔮 Neural Alchemy

**Neural Alchemy** is a high-performance, local-first observability and control platform designed for real-time interaction with Large Language Models (LLMs). It provides deep insights into the neural processes of models like GPT-2 and TinyLlama, allowing researchers and developers to visualize and intervene in the inference cycle.

---

## 🏗️ System Architecture

The platform follows a decoupled architecture, ensuring minimal latency overhead during real-time telemetry streaming.

```mermaid
graph TD
    subgraph "Frontend Layer (React + Vite)"
        A[Dashboard UI] -->|WebSocket| B[Telemetry Context]
        B -->|Action Streams| C[Visualization Components]
    end

    subgraph "Telemetry Layer (FastAPI)"
        D[WebSocket Server] -->|Pydantic Schemas| E[Control Bus]
        E <-->|Async Hooks| D
    end

    subgraph "Inference Layer (PyTorch)"
        F[LLM Runtime] -->|Activation Hooks| G[Telemetry Provider]
        G -->|Real-time Metrics| E
        E -->|Causal Interventions| F
    end

    B <--> D
```

---

## 🚀 Core Features

-   **Real-time Streaming**: Instant visualization of token generation and confidence scores.
-   **Neural Observability**: Monitor layer-wise activation intensity, entropy, and surprisal.
-   **Causal Intervention**: Live activation steering through mid-layer "nudging" to influence model output.
-   **Memory & Latency Tracking**: Integrated system resource monitoring (CPU/RAM) and per-token generation latency.
-   **Cyberpunk Aesthetics**: A premium, high-contrast dark theme optimized for sustained analytical focus.

---

## 📸 Platform Walkthrough

### 1. Mission Control & Output Stream
The central hub for initiating inference. Monitor the "Neural Output Stream" as it generates text in real-time, alongside key high-level metrics like **Entropy** (uncertainty) and **Stability**.

![Mission Control Dashboard](file:///home/ghost/Nueral-alchemy/assets/1.jpg)
> **Output Stream**: View the raw token generation with highlighted confidence levels.
> **Predictive Alternatives**: See the top-K probability distribution for the next predicted token.

### 2. Causal Intervention & Thought Trajectory
Take direct control of the model's internal state. The **Causal Intervention** panel allows you to amplify or dampen specific layer activations during generation.

![Causal Intervention](file:///home/ghost/Nueral-alchemy/assets/2.jpg)
> **Thought Trajectory**: A line chart visualizing the evolution of hidden state intensity across model layers.
> **Token Probability Matrix**: A step-by-step history of chosen tokens versus their top alternatives.

### 3. Performance Metrics & Attention Field Map
Detailed analytical view for performance profiling and attention mechanism breakdown.

![Attention Map & Performance](file:///home/ghost/Nueral-alchemy/assets/3.jpg)
> **Performance Metrics**: Track the minimum, maximum, and average latency (ms) for each token produced.
> **Attention Heatmap**: A visual field map showing where the model is focusing its attention across different layers and heads.

---

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- PyTorch (compatible with your hardware: CPU/CUDA)

### Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Create and activate a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Launch the telemetry server:
    ```bash
    python server.py
    ```

### Frontend Setup
1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install packages:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

---

## 🧪 Tech Stack

-   **Backend**: FastAPI, PyTorch, HuggingFace Transformers, psutil.
-   **Frontend**: React, TypeScript, Vite, TailwindCSS, Recharts, Lucide Icons.
-   **Protocols**: WebSockets for low-latency full-duplex communication.

---

## 📄 License

MIT © 2026 Neural Alchemy
