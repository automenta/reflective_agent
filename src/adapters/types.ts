export interface GenerationResult {
  text: string;
  entropy: number; // The uncertainty signal
  embedding: number[]; // The semantic position
}

export interface IInferenceEngine {
  generate(prompt: string): Promise<GenerationResult>;
  embed(text: string): Promise<number[]>;
}
