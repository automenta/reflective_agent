import { IInferenceEngine } from '../adapters/types.js';
import { LocalEngine } from '../adapters/transformers.js';
import { CloudEngine } from '../adapters/langchain.js';
import { HopfieldManifold } from '../memory/hopfield.js';
import { TopologicalAnalyzer } from '../math/topology.js';
import chalk from 'chalk';

export class RCA {
  private engine: IInferenceEngine;
  private manifold: HopfieldManifold;
  private topology: TopologicalAnalyzer;
  private initialized = false;
  
  // Configuration
  private maxDepth = 4;
  private entropyThreshold = 1.8; // Bits. 2.0 is usually "confused"

  constructor() {
    // Factory selection based on Env
    if (process.env.COMPUTE_PROVIDER === 'cloud') {
      this.engine = new CloudEngine();
    } else {
      this.engine = new LocalEngine(process.env.LOCAL_MODEL);
    }
    
    this.manifold = new HopfieldManifold(this.engine);
    this.topology = new TopologicalAnalyzer();
  }

  private async init() {
    if (this.initialized) return;
    
    // Seed the 'Agent' memory (Identity/Persona)
    // This ensures the Tripartite Manifold has an "Agent" dimension to retrieve from.
    await this.manifold.store(
      "I am a Recursive Cognitive Architecture (RCA). I think by recursively refining my goals when I am uncertain or looping. I use energy-based memory to ground my reasoning.",
      'agent'
    );
    await this.manifold.store(
      "My core directive is to seek semantic coherence and low-entropy states.",
      'agent'
    );
    
    this.initialized = true;
  }

  async think(goal: string, depth = 0): Promise<string> {
    await this.init();
    const indent = "  ".repeat(depth);
    
    if (depth >= this.maxDepth) {
      console.log(chalk.red(`${indent}[Cognitive Limit Reached]`));
      return `[Cognitive Limit] ${await this.quickAns(goal)}`;
    }

    // 1. Manifold Retrieval (Tripartite Fusion)
    const goalVec = await this.engine.embed(goal);
    
    const stateContext = await this.manifold.retrieve(goalVec, 'state');
    const agentContext = await this.manifold.retrieve(goalVec, 'agent');
    const actionContext = await this.manifold.retrieve(goalVec, 'action');

    // Fuse context streams (The Precuneus role)
    const context = `
[STATE MEMORY]:
${stateContext || "None"}

[AGENT IDENTITY]:
${agentContext || "None"}

[ACTION HISTORY]:
${actionContext || "None"}
`.trim();

    // 2. Inference
    const prompt = `Context:\n${context}\n\nGoal: ${goal}\n\nSolution:`;
    const result = await this.engine.generate(prompt);

    // 3. Diagnostics
    // A. Entropy Check (Uncertainty)
    const isUncertain = result.entropy > this.entropyThreshold;
    
    // B. Topology Check (Loops)
    this.topology.addState(result.embedding, result.text);
    const isLooping = this.topology.detectLoop(result.embedding);

    // Coloring logic
    let entropyColor = chalk.green;
    if (result.entropy > 1.5) entropyColor = chalk.yellow;
    if (result.entropy > 2.0) entropyColor = chalk.red;

    const loopColor = isLooping ? chalk.red : chalk.green;

    console.log(`${indent}Depth ${depth} | Entropy: ${entropyColor(result.entropy.toFixed(2))} | Loop: ${loopColor(isLooping)}`);

    // 4. Recursive Control
    if (isUncertain || isLooping) {
      // REFRAME
      const trigger = isLooping ? 'Loop' : 'Entropy';
      console.log(chalk.yellow(`${indent}>> REFRAMING triggered by ${trigger}`));
      
      const critique = await this.engine.generate(
        `Goal: ${goal}\nFailed Output: ${result.text}\nTask: Ask a simpler question to solve this.`
      );
      
      const newGoal = critique.text;
      
      // Store failure as repulsive memory
      await this.manifold.store(`Avoid logic: ${result.text}`, 'action');
      
      return await this.think(newGoal, depth + 1);
    }

    // 5. Success
    await this.manifold.store(result.text, 'state');
    return result.text;
  }

  private async quickAns(q: string) {
    return (await this.engine.generate(q)).text;
  }
}
