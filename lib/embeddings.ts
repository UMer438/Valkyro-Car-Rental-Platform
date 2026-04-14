import { pipeline } from '@xenova/transformers';

// Singleton for the pipeline to avoid reloading model on every call
type EmbeddingExtractor = (text: string, options: { pooling: 'mean'; normalize: true }) => Promise<{ data: ArrayLike<number> }>;
let extractor: EmbeddingExtractor | null = null;

export async function generateEmbedding(text: string): Promise<number[]> {
    if (!extractor) {
        const raw = (await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2')) as unknown;
        if (typeof raw !== 'function') {
            throw new Error('Embedding pipeline did not return a callable extractor');
        }
        extractor = raw as EmbeddingExtractor;
    }

    const output = await extractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}
