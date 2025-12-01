export class InformationTheory {
  /**
   * Calculates Shannon Entropy H(x) = -Σ p(x) log p(x)
   * High entropy = High uncertainty / Confusion.
   * @param probs Array of probabilities
   */
  static calculateEntropy(probs: number[]): number {
    let entropy = 0;
    for (const p of probs) {
      if (p > 0) {
        entropy -= p * Math.log2(p);
      }
    }
    return entropy;
  }

  /**
   * Softmax function to convert logits to probabilities
   */
  static softmax(logits: number[]): number[] {
    const maxLogit = Math.max(...logits);
    const exps = logits.map(l => Math.exp(l - maxLogit));
    const sumExps = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sumExps);
  }

  /**
   * Calculates Lexical Diversity (TTR - Type-Token Ratio) as a proxy for entropy.
   * High diversity suggests higher information content/uncertainty.
   * Scaled to roughly match Shannon entropy range (0.0 - 3.0+).
   */
  static calculateLexicalDiversity(text: string): number {
    if (!text || text.length === 0) return 0.5;
    
    const tokens = text.toLowerCase().split(/\s+/);
    if (tokens.length === 0) return 0.5;

    const uniqueTokens = new Set(tokens);
    const ttr = uniqueTokens.size / tokens.length;

    // Scale TTR (0-1) to Entropy-like range. 
    // High TTR (1.0) -> High Entropy (e.g. 2.5)
    // Low TTR (0.1) -> Low Entropy (e.g. 0.2)
    return ttr * 2.5; 
  }
}
