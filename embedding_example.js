const { Anthropic } = require('@anthropic-ai/sdk');
require('dotenv').config();

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY, // Make sure to set this in your .env file
});

/**
 * Create embedding vector using Claude Sonnet model
 * @param {string} text - The text to embed
 * @param {string} model - The model to use (default: claude-3-sonnet-20240229)
 * @returns {Promise<Object>} - The embedding response
 */
async function createEmbedding(text, model = 'claude-3-sonnet-20240229') {
  try {
    const response = await anthropic.embeddings.create({
      model: model,
      input: text,
    });
    
    return {
      embedding: response.embedding,
      dimensions: response.embedding.length,
      model: response.model,
      usage: response.usage
    };
  } catch (error) {
    console.error('Error creating embedding:', error);
    throw error;
  }
}

/**
 * Create embeddings for multiple texts
 * @param {string[]} texts - Array of texts to embed
 * @param {string} model - The model to use
 * @returns {Promise<Object[]>} - Array of embedding responses
 */
async function createBatchEmbeddings(texts, model = 'claude-3-sonnet-20240229') {
  try {
    const embeddings = [];
    
    for (const text of texts) {
      const embedding = await createEmbedding(text, model);
      embeddings.push({
        text: text,
        ...embedding
      });
    }
    
    return embeddings;
  } catch (error) {
    console.error('Error creating batch embeddings:', error);
    throw error;
  }
}

/**
 * Calculate cosine similarity between two embedding vectors
 * @param {number[]} embedding1 - First embedding vector
 * @param {number[]} embedding2 - Second embedding vector
 * @returns {number} - Cosine similarity score (-1 to 1)
 */
function cosineSimilarity(embedding1, embedding2) {
  if (embedding1.length !== embedding2.length) {
    throw new Error('Embedding vectors must have the same dimensions');
  }
  
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;
  
  for (let i = 0; i < embedding1.length; i++) {
    dotProduct += embedding1[i] * embedding2[i];
    norm1 += embedding1[i] * embedding1[i];
    norm2 += embedding2[i] * embedding2[i];
  }
  
  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

/**
 * Find most similar text using embeddings
 * @param {string} queryText - The query text
 * @param {string[]} candidateTexts - Array of candidate texts to compare against
 * @param {string} model - The model to use
 * @returns {Promise<Object>} - Most similar text with similarity score
 */
async function findMostSimilar(queryText, candidateTexts, model = 'claude-3-sonnet-20240229') {
  try {
    // Create embedding for query text
    const queryEmbedding = await createEmbedding(queryText, model);
    
    // Create embeddings for candidate texts
    const candidateEmbeddings = await createBatchEmbeddings(candidateTexts, model);
    
    // Calculate similarities
    const similarities = candidateEmbeddings.map((candidate, index) => ({
      text: candidate.text,
      similarity: cosineSimilarity(queryEmbedding.embedding, candidate.embedding),
      index: index
    }));
    
    // Sort by similarity (highest first)
    similarities.sort((a, b) => b.similarity - a.similarity);
    
    return {
      query: queryText,
      mostSimilar: similarities[0],
      allSimilarities: similarities
    };
  } catch (error) {
    console.error('Error finding most similar text:', error);
    throw error;
  }
}

// Example usage
async function main() {
  try {
    console.log('=== Claude Sonnet Embedding Examples ===\n');
    
    // Example 1: Single text embedding
    console.log('1. Creating single text embedding:');
    const singleText = "The quick brown fox jumps over the lazy dog";
    const singleEmbedding = await createEmbedding(singleText);
    console.log(`Text: "${singleText}"`);
    console.log(`Dimensions: ${singleEmbedding.dimensions}`);
    console.log(`Model: ${singleEmbedding.model}`);
    console.log(`First 5 values: [${singleEmbedding.embedding.slice(0, 5).join(', ')}...]`);
    console.log(`Usage: ${JSON.stringify(singleEmbedding.usage)}\n`);
    
    // Example 2: Batch embeddings
    console.log('2. Creating batch embeddings:');
    const texts = [
      "Machine learning is a subset of artificial intelligence",
      "Deep learning uses neural networks with multiple layers",
      "Natural language processing helps computers understand human language",
      "The weather is sunny today"
    ];
    
    const batchEmbeddings = await createBatchEmbeddings(texts);
    console.log(`Created ${batchEmbeddings.length} embeddings\n`);
    
    // Example 3: Similarity search
    console.log('3. Finding most similar text:');
    const query = "What is artificial intelligence?";
    const candidates = [
      "AI is the simulation of human intelligence in machines",
      "Machine learning is a subset of artificial intelligence",
      "The weather is sunny today",
      "Deep learning uses neural networks"
    ];
    
    const similarityResult = await findMostSimilar(query, candidates);
    console.log(`Query: "${query}"`);
    console.log(`Most similar: "${similarityResult.mostSimilar.text}"`);
    console.log(`Similarity score: ${similarityResult.mostSimilar.similarity.toFixed(4)}`);
    console.log('\nAll similarities:');
    similarityResult.allSimilarities.forEach((item, index) => {
      console.log(`${index + 1}. "${item.text}" (${item.similarity.toFixed(4)})`);
    });
    
  } catch (error) {
    console.error('Error in main:', error);
  }
}

// Export functions for use in other modules
module.exports = {
  createEmbedding,
  createBatchEmbeddings,
  cosineSimilarity,
  findMostSimilar
};

// Run examples if this file is executed directly
if (require.main === module) {
  main();
}