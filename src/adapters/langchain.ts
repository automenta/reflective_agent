import { ChatOpenAI } from "@langchain/openai";
import { OpenAIEmbeddings } from "@langchain/openai";
import { IInferenceEngine, GenerationResult } from './types.js';

export class CloudEngine implements IInferenceEngine {
  private llm: ChatOpenAI;
  private embedder: OpenAIEmbeddings;

  constructor() {
    this.llm = new ChatOpenAI({ temperature: 0.7 });
    this.embedder = new OpenAIEmbeddings();
  }

  async embed(text: string): Promise<number[]> {
    return await this.embedder.embedQuery(text);
  }

  async generate(prompt: string): Promise<GenerationResult> {
    // 1. Generate
    const response = await this.llm.invoke(prompt);
    const text = response.content as string;
    const embedding = await this.embed(text);

    // 2. Entropy Proxy: "Self-Consistency Check"
    // We generate a quick validation check. If the model doubts itself, entropy is high.
    // This is cheaper than generating 5 samples.
    const check = await this.llm.invoke(
      `I said: "${text}".\nOn a scale of 0.0 to 1.0, how likely is this to be hallucinated or incorrect? Return ONLY the number.`
    );
    
    const entropy = parseFloat(check.content as string) || 0.5;

    return { text, entropy, embedding };
  }
}
