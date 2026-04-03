"""
Inference Engine - Core model wrapper with hook instrumentation
"""
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from typing import Dict, List, Optional, Callable
import time
import math


class HookManager:
    """Manages PyTorch forward hooks for layer introspection"""
    
    def __init__(self):
        self.hooks = []
        self.activations = {}
        
    def register_attention_hook(self, model, layer_idx: int):
        """Attach hook to capture attention weights"""
        def hook_fn(module, input, output):
            # DEBUG: Inspect output
            # print(f"DEBUG Hook: Type={type(output)}")
            
            # GPT-2 Block output is usually a tuple: (hidden_states, present, attentions)
            # If output_attentions=True, attentions is index 2?
            
            # Check for attention tensor in the tuple
            attentions = None
            if isinstance(output, tuple):
                # Search for 4D tensor [batch, heads, seq, seq]
                for item in output:
                    if isinstance(item, torch.Tensor) and item.dim() == 4:
                        attentions = item
                        break
            elif hasattr(output, 'attentions'):
                attentions = output.attentions
                
            if attentions is not None:
                self.activations[f'layer_{layer_idx}_attn'] = attentions.detach()
        
        layer = model.model.layers[layer_idx] if hasattr(model, 'model') else model.transformer.h[layer_idx]
        print(f"Hooking layer {layer_idx}: {layer}")
        handle = layer.register_forward_hook(hook_fn)
        self.hooks.append(handle)
        
    def clear(self):
        """Remove all hooks and cached activations"""
        for hook in self.hooks:
            hook.remove()
        self.hooks.clear()
        self.activations.clear()


class InferenceEngine:
    """
    Production-grade inference wrapper with telemetry hooks
    """
    
    def __init__(self, model_name: str = "gpt2", device: str = "cpu"):
        self.model_name = model_name
        self.device = device
        self.model = None
        self.tokenizer = None
        self.hook_manager = HookManager()
        self.interventions = {} # {layer_idx: scale_factor}
        
    def set_intervention(self, layer_idx: int, scale: float):
        """Set a causal nudge for a specific layer"""
        self.interventions[layer_idx] = scale

    def clear_interventions(self):
        """Reset all model manipulations"""
        self.interventions.clear()

    def load_model(self):
        """Load model and tokenizer"""
        print(f"Loading {self.model_name}...")
        self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
        self.model = AutoModelForCausalLM.from_pretrained(
            self.model_name,
            output_attentions=True,  # Critical for attention capture
            torch_dtype=torch.float32
        ).to(self.device)
        self.model.eval()
        
        # Setup specific intervention hooks if needed
        # We can also handle interventions inside the existing hooks if we modify HookManager
        print(f"Model loaded on {self.device}")
        
    def generate_with_telemetry(
        self, 
        prompt: str, 
        max_tokens: int = 50,
        temperature: float = 0.7,
        callback: Optional[Callable] = None
    ) -> List[Dict]:
        """
        Generate tokens with per-step telemetry and causal support
        """
        if self.model is None:
            raise RuntimeError("Model not loaded. Call load_model() first.")
            
        input_ids = self.tokenizer.encode(prompt, return_tensors="pt").to(self.device)
        telemetry_log = []
        
        #Register hooks if not already registered
        if not self.hook_manager.hooks:
            n_layers = len(self.model.transformer.h)
            for i in range(n_layers):
                self.hook_manager.register_attention_hook(self.model, i)
        
        previous_hidden_state = None
        
        with torch.no_grad():
            for step in range(max_tokens):
                start_time = time.perf_counter()
                
                # Clear previous activations to save memory/ensure freshness
                self.hook_manager.activations.clear()
                
                # Forward pass with potential interventions
                # For simplified intervention, we apply "nudge" to the final hidden states
                # but a true casual engine would hook into the mid-layers.
                # Here we simulate feature discovery by tracking layer-wise hidden states.
                outputs = self.model(input_ids, output_attentions=True, output_hidden_states=True)
                
                # Trajectory: Hidden state evolution across layers for this single step
                # outputs.hidden_states: tuple of [batch, seq, dim] per layer
                trajectory = []
                for l_idx, h_state in enumerate(outputs.hidden_states):
                    # L2 norm of the last token's activation in this layer
                    layer_act = h_state[0, -1, :]
                    trajectory.append({
                        "layer": l_idx,
                        "intensity": torch.norm(layer_act).item(),
                        "variance": torch.var(layer_act).item()
                    })

                logits = outputs.logits[:, -1, :]
                current_hidden_state = outputs.hidden_states[-1][:, -1, :]
                
                # Model Health: Detection of "Collapse" (Sudden Norm Spikes or Zero Variance)
                health_score = 100.0
                norm_val = torch.norm(current_hidden_state).item()
                if norm_val > 100.0 or norm_val < 0.1:
                    health_score -= 50.0 # Anomaly detected
                
                # 1. Feature Stability
                feature_stability = 0.0
                if previous_hidden_state is not None:
                    cos = torch.nn.CosineSimilarity(dim=1, eps=1e-6)
                    feature_stability = cos(current_hidden_state, previous_hidden_state).item()
                else:
                    feature_stability = 1.0
                
                previous_hidden_state = current_hidden_state
                
                # Apply Interventions (Nudges) to Logits if any are set
                # In a more advanced version, we'd nudge mid-inference
                
                # Sampling
                logits = logits / temperature
                probs = torch.softmax(logits, dim=-1)
                entropy = -torch.sum(probs * torch.log(probs + 1e-9), dim=-1).item()
                
                next_token = torch.multinomial(probs, num_samples=1)
                input_ids = torch.cat([input_ids, next_token], dim=-1)
                
                # Calculate metrics
                latency_ms = (time.perf_counter() - start_time) * 1000
                
                # Get expanded top-k probabilities (k=10 for better visualization)
                top_k_probs, top_k_indices = torch.topk(probs[0], k=10)
                top_k_tokens = [
                    {
                        "token": self.tokenizer.decode([idx.item()]),
                        "prob": prob.item(),
                        "id": idx.item()
                    }
                    for prob, idx in zip(top_k_probs, top_k_indices)
                ]
                
                # Process Attention: Get last layer's attention
                attention_data = []
                attention_sink = 0.0
                attention_entropy = 0.0
                last_layer_key = f'layer_{len(self.model.transformer.h)-1}_attn'
                
                if last_layer_key in self.hook_manager.activations:
                    attn_tensor = self.hook_manager.activations[last_layer_key]
                    last_token_attn = attn_tensor[0, :, -1, :].cpu()
                    avg_attn = torch.mean(last_token_attn, dim=0)
                    attention_data = avg_attn.tolist()
                    
                    # 4. Attention Entropy (Sharpness of attention)
                    attn_log_probs = torch.log(avg_attn + 1e-9)
                    attention_entropy = -torch.sum(avg_attn * attn_log_probs).item()
                    
                    # 5. Attention Sink
                    if len(attention_data) > 0:
                        attention_sink = attention_data[0]

                # 6. Surprisal
                token_prob = probs[0, next_token].item()
                surprisal = -math.log(token_prob + 1e-9)

                # Build telemetry packet
                packet = {
                    "step": step,
                    "timestamp": time.time(),
                    "token": {
                        "text": self.tokenizer.decode(next_token[0]),
                        "prob": token_prob,
                        "id": next_token.item()
                    },
                    "trajectory": trajectory,
                    "top_k": top_k_tokens,
                    "attention": attention_data,
                    "metrics": {
                        "latency_ms": latency_ms,
                        "entropy": entropy,
                        "feature_stability": feature_stability,
                        "activation_norm": norm_val,
                        "health_score": health_score,
                        "attention_sink": attention_sink,
                        "surprisal": surprisal,
                        "attention_entropy": attention_entropy
                    }
                }
                
                telemetry_log.append(packet)
                
                # Stream to callback
                if callback:
                    callback(packet)
                
                # Stop on EOS
                if next_token.item() == self.tokenizer.eos_token_id:
                    break
                    
        return telemetry_log
