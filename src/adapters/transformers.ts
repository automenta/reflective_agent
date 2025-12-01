import { pipeline, env } from '@xenova/transformers';
import { IInferenceEngine, GenerationResult } from './types.js';
import { InformationTheory } from '../math/entropy.js';

// Skip local model checks for speed, force download from Hub
env.allowLocalModels = false;
env.useBrowserCache = false;

export class LocalEngine implements IInferenceEngine {
  private generator: any;
  private featureExtractor: any;
  private modelName: string;

  constructor(modelName = "Xenova/Qwen1.5-0.5B-Chat") {
    this.modelName = modelName;
  }

  async init() {
    if (!this.generator) {
      console.log(`[System] Loading local neural network: ${this.modelName}...`);
      // Quantized text generation pipeline
      this.generator = await pipeline('text-generation', this.modelName);
      // Lightweight embedding model pipeline
      this.featureExtractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
  }

  async embed(text: string): Promise<number[]> {
    await this.init();
    const output = await this.featureExtractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  }

  async generate(prompt: string): Promise<GenerationResult> {
    await this.init();

    // Access model and tokenizer directly from the pipeline
    const model = this.generator.model;
    const tokenizer = this.generator.tokenizer;

    // 0. Format Prompt (ChatML for Qwen)
    const formattedPrompt = `<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;

    // 1. Tokenize
    const model_inputs = await tokenizer(formattedPrompt, { return_tensors: 'pt' });

    // 2. Generate with scores
    const output = await model.generate(
      model_inputs.input_ids, // inputs
      {
        max_new_tokens: 150,
        temperature: 0.7,
        do_sample: true,
        return_dict_in_generate: true,
        output_scores: true, 
      }, // generation_config
      null, // logits_processor
      {
        inputs_attention_mask: model_inputs.attention_mask,
      } // options
    );

    // 3. Decode Text
    const generatedSequence = output.sequences[0];
    const fullText = tokenizer.decode(generatedSequence, { skip_special_tokens: true });
    
    let text = fullText;
    const promptRef = `user\n${prompt}\nassistant\n`;
    if (text.includes(promptRef)) {
      text = text.replace(promptRef, '');
    } else {
      text = text.replace(prompt, '').replace("user\n", "").replace("assistant\n", "").trim();
    }
    text = text.trim();

    // 4. Calculate Entropy
    let avgEntropy = 0;

    // Check if output.scores exists and is not empty
    if (output.scores && output.scores.length > 0) {
      let totalEntropy = 0;
      const checkWindow = Math.min(output.scores.length, 5);
      
      for (let i = output.scores.length - checkWindow; i < output.scores.length; i++) {
        const logitsTensor = output.scores[i];
        const logits = Array.from(logitsTensor.data as Float32Array);
        const probs = InformationTheory.softmax(logits);
        totalEntropy += InformationTheory.calculateEntropy(probs);
      }
      avgEntropy = totalEntropy / checkWindow;
    } else {
      // Fallback: Lexical Diversity
      avgEntropy = InformationTheory.calculateLexicalDiversity(text);
    }

    const embedding = await this.embed(text);

    return {
      text,
      entropy: avgEntropy,
      embedding
    };
  }
}
