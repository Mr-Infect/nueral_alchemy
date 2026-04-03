# 🔮 Neural Alchemy

> **Observe, Control, and Understand LLMs in Real-Time.**

**Neural Alchemy** is a high-performance observability suite for Large Language Models (LLMs). It provides a "glass-box" view into the internal decision-making processes of models like GPT-2 and TinyLlama, combining deep neural metrics with real-time causal control.

---

## 🏗️ How it Works

The system bridges the gap between raw Python model inference and a responsive React UI using a high-speed telemetry bridge.

```mermaid
graph TD
    User["👤 User Prompt"] --> UI["💻 React Dashboard"]
    UI -->|Socket Control| Server["⚡ FastAPI Telemetry Server"]
    Server -->|Activation Hooks| LLM["🧠 LLM Runtime (PyTorch)"]
    LLM -->|Real-time Metrics| Server
    Server -->|Streaming Data| UI
```

---

## 🌟 Core Pillars

### 1. High-Density Observability
Get a high-fidelity view of what’s happening inside the model. Instead of just seeing text output, you monitor the "heartbeat" of every token:
- **Entropy & Surprisal**: Measure model uncertainty and prediction "shocks" in real-time.
- **Activation Intensity**: Track how strongly different layers of the bridge (Llama/GPT) are firing.

### 2. Causal Intervention (Steering)
Most LLM tools are read-only. **Neural Alchemy** is interactive:
- **Layer Nudging**: Manually amplify or dampen activations in specific layers to "steer" the model towards different styles or topics without changing the prompt.
- **Why it matters**: This allows researchers to understand which layers control specific behaviors (like sentiment, logic, or tone).

### 3. Latency & Resource Profiling
Production-grade monitoring for hardware efficiency:
- **Per-Token Latency**: Precise measurement of the time taken for each individual token.
- **System Telemetry**: Native CPU and RAM tracking built directly into the dashboard.

---

## 📸 visual Tour

### 🏁 Mission Control & Streaming
*Monitor the model as it thinks.*

![Mission Control Dashboard](file:///home/ghost/Nueral-alchemy/assets/1.jpg)

> [!NOTE]
> **Key Features Shown**:
> - **Entropy**: Visualizes the model's confidence level for the current word.
> - **Predictive Alternatives**: See the "runners-up" tokens that the model almost chose.

---

### 🕹️ Causal Steering & trajectory
*Manipulate the model's internal hidden states.*

![Causal Intervention](file:///home/ghost/Nueral-alchemy/assets/2.jpg)

> [!TIP]
> **What to look for**:
> - **Layer Nudge**: Use these sliders to inject bias into mid-layer activations.
> - **Thought Trajectory**: The purple line shows the "evolution" of a token through the model's layers.

---

### 🔥 Attention & Performance
*Visualizing the focus and efficiency of the neural network.*

![Attention Map & Performance](file:///home/ghost/Nueral-alchemy/assets/3.jpg)

> [!IMPORTANT]
> **Insights from this view**:
> - **Attention Heatmap**: Shows exactly which previous words the model is focusing on to generate the next one.
> - **Performance Cluster**: Real-time stats on whether your hardware is keeping up with the inference speed.

---

## 🚀 Quick Start

### 1. Backend (Python)
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python server.py
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Inference** | PyTorch, HuggingFace Transformers |
| **Telemetry** | FastAPI, WebSockets, Python-Psutil |
| **Visualization** | React, TypeScript, TailwindCSS, Recharts |

---

## 📄 License
MIT © 2026 Neural Alchemy
