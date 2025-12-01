# Recursive Cognitive Architecture (RCA)

**A Novel Cognitive Architecture for Metacognitive AI**

Based on: https://github.com/angrysky56/reflective-agent-architecture

## Overview

The Recursive Cognitive Architecture (RCA), formerly known as Reflective Agent Architecture (RAA), is a research prototype that integrates modern associative memory, metacognitive monitoring, and dynamic goal reframing to enable AI systems to detect confusion, search for alternative conceptual framings, and achieve insight-like problem solving.

This implementation ("rca-ultimate") focuses on a clean, TypeScript-based architecture that can run fully offline using local models (Transformers.js) or connect to cloud providers (LangChain/OpenAI).

## Project Structure

```text
rca-ultimate/
├── package.json
├── tsconfig.json
├── .env                  # Configuration (Defaults to offline)
├── src/
│   ├── math/             # THE PHYSICS ENGINE
│   │   ├── entropy.ts    # Shannon Information Theory
│   │   ├── topology.ts   # Graph Cycle Detection
│   │   └── tensor.ts     # Vector/Matrix operations
│   ├── adapters/         # THE MODEL LAYER
│   │   ├── types.ts
│   │   ├── transformers.ts # Local Inference (Default)
│   │   └── langchain.ts    # Cloud Inference (Optional)
│   ├── memory/           # THE MANIFOLD
│   │   └── hopfield.ts   # Energy-based Associative Memory
│   ├── core/
│   │   └── Agent.ts      # The Recursive Loop
│   └── server/
│       └── mcp.ts        # Protocol Entrypoint
└── tests/
    └── run.ts            # CLI Runner
```

## Core Components

### 1. The Math Layer (The Physics Engine)
- **Entropy (Shannon)**: Calculates true uncertainty from raw logits (if available) or lexical diversity proxies. High entropy triggers reframing.
- **Topology (Sheaf Cohomology Proxy)**: Detects logic loops by analyzing the cosine similarity trajectory of the agent's thought embeddings.
- **Tensor**: Lightweight vector math for embeddings and similarity calculations.

### 2. The Model Adapters
- **Local (Transformers.js)**: The default provider. Runs `Xenova/Qwen1.5-0.5B-Chat` locally in the browser/Node environment. No API keys required.
- **Cloud (LangChain)**: Optional adapter for OpenAI/Anthropic models, using sampling consistency as an entropy proxy.

### 3. Memory Manifold (Hopfield Dynamics)
Implements Energy-Based Retrieval. Memories are stored as attractors. The system retrieves memories that "lower the energy" of the current query state (i.e., have high resonance/similarity).

### 4. The Recursive Agent
The core loop:
1.  **Retrieve**: Fetch context from the Hopfield Manifold.
2.  **Think**: Generate a solution using the Inference Engine.
3.  **Diagnose**: Check Entropy (Uncertainty) and Topology (Loops).
4.  **Recurse**: If uncertain or looping, trigger a **Reframing** step (ask a simpler question) and recurse.
5.  **Learn**: Store the result back into the Manifold.

## Installation & Usage

### Prerequisites
- Node.js v18+

### Setup
1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Configure Environment:**
    The `.env` file defaults to local computation.
    ```env
    COMPUTE_PROVIDER=local
    LOCAL_MODEL=Xenova/Qwen1.5-0.5B-Chat
    ```

### Running the Agent (CLI)
To ask a question and see the thought process:

```bash
npm run cli "Explain the connection between Entropy and Compression."
```

### Running the MCP Server
To expose the agent as a Model Context Protocol (MCP) server:

```bash
npm start
```

## Theoretical Foundations

RCA synthesizes three active research frontiers:

1.  **Modern Hopfield Networks**: Exponential-capacity associative memory.
2.  **Entropy-Based Metacognition**: Detection of model uncertainty.
3.  **Sheaf Cohomology for Predictive Coding**: Topological analysis of network learning dynamics.

### The "Aha!" Loop

```
1. Task Input → Deconstruct tool fragments into {State, Agent, Action}
2. Tripartite Manifold retrieves from each domain
3. Precuneus fuses streams using Energy Gating
4. Director monitors entropy of the fused state → Detects "clash"
5. If Clash: Director suppresses current goal & searches Manifold
6. Pointer updates with new goal
7. Processor resumes with new framing → Success
```

## Historical Context & Features (from v2)

The RAA/RCA architecture has evolved to include:
-   **Tripartite Manifold**: A 3-layer cognitive space (State, Agent, Action).
-   **Precuneus Integrator**: Fuses multimodal streams into a unified "conscious" context.
-   **Energy-Aware Architecture**: Monitors cognitive energy (Joules) and enforces metabolic constraints.
-   **Stereoscopic Engine**: Dual-layer dynamics checking Generative vs Continuity fields.
-   **System 3 (Antifragile Agent Factory)**: dynamically spawns specialized agents to resolve structural obstructions.

*Note: This v3 implementation ("rca-ultimate") streamlines these concepts into a singular, high-performance TypeScript core.*

## License

MIT License
