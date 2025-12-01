import { VectorMath } from './tensor.js';

export class TopologicalAnalyzer {
  private history: { embedding: number[], content: string }[] = [];
  private readonly LOOP_THRESHOLD = 0.92; // Cosine similarity threshold

  addState(embedding: number[], content: string) {
    this.history.push({ embedding, content });
  }

  /**
   * Detects if we have returned to a previous semantic state (Cycle Detection).
   * This indicates a "Hole" in the reasoning topology.
   */
  detectLoop(currentEmbedding: number[]): boolean {
    if (this.history.length < 2) return false;

    // Check against all history EXCEPT the immediate previous step (which is naturally similar)
    for (let i = 0; i < this.history.length - 1; i++) {
      const similarity = VectorMath.cosineSimilarity(currentEmbedding, this.history[i].embedding);
      if (similarity > this.LOOP_THRESHOLD) {
        return true; // Topology is non-contractible (Loop detected)
      }
    }
    return false;
  }
}
