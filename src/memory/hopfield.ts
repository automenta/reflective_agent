import { VectorMath } from '../math/tensor.js';

type MemoryType = 'state' | 'agent' | 'action';

interface Engram {
  id: string;
  vector: number[];
  content: string;
  type: MemoryType;
  energy: number; // Frequency/Reinforcement
}

export class HopfieldManifold {
  private engrams: Engram[] = [];
  private engine: any; // Reference to embedding engine

  constructor(engine: any) {
    this.engine = engine;
  }

  async store(content: string, type: MemoryType) {
    const vector = await this.engine.embed(content);
    this.engrams.push({
      id: Math.random().toString(36),
      vector,
      content,
      type,
      energy: 1.0 // Initial energy
    });
  }

  /**
   * Retrieves memories effectively acting as "Attractor Basins".
   * We look for vectors that have high resonance (cosine sim) with the query.
   */
  async retrieve(queryVec: number[], type?: MemoryType): Promise<string> {
    if (this.engrams.length === 0) return "";

    // Sort by Energy Minimization (Correlation)
    const relevant = this.engrams
      .filter(e => type ? e.type === type : true)
      .map(e => ({
        content: e.content,
        similarity: VectorMath.cosineSimilarity(queryVec, e.vector) * e.energy
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3); // Top 3 attractors

    return relevant.map(r => r.content).join("\n");
  }
}
