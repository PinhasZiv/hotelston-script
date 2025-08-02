# Claude Sonnet Embeddings

This project demonstrates how to create embedding vectors using the Claude Sonnet model via the Anthropic API.

## Features

- ✅ Create single text embeddings
- ✅ Batch embedding creation
- ✅ Cosine similarity calculation
- ✅ Semantic similarity search
- ✅ Easy-to-use API wrapper functions

## Prerequisites

1. **Anthropic API Key**: Get your API key from [Anthropic Console](https://console.anthropic.com/)
2. **Node.js**: Version 16 or higher
3. **npm**: For package management

## Installation

1. **Clone or download this project**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up your API key**:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and replace `your_api_key_here` with your actual Anthropic API key.

## Usage

### Basic Embedding Creation

```javascript
const { createEmbedding } = require('./embedding_example');

async function example() {
  const text = "The quick brown fox jumps over the lazy dog";
  const embedding = await createEmbedding(text);
  
  console.log(`Dimensions: ${embedding.dimensions}`);
  console.log(`Model: ${embedding.model}`);
  console.log(`First 5 values: [${embedding.embedding.slice(0, 5).join(', ')}...]`);
}
```

### Batch Embeddings

```javascript
const { createBatchEmbeddings } = require('./embedding_example');

async function batchExample() {
  const texts = [
    "Machine learning is a subset of AI",
    "Deep learning uses neural networks",
    "Natural language processing helps computers understand text"
  ];
  
  const embeddings = await createBatchEmbeddings(texts);
  console.log(`Created ${embeddings.length} embeddings`);
}
```

### Similarity Search

```javascript
const { findMostSimilar } = require('./embedding_example');

async function similarityExample() {
  const query = "What is artificial intelligence?";
  const candidates = [
    "AI is the simulation of human intelligence in machines",
    "Machine learning is a subset of artificial intelligence",
    "The weather is sunny today"
  ];
  
  const result = await findMostSimilar(query, candidates);
  console.log(`Most similar: "${result.mostSimilar.text}"`);
  console.log(`Similarity score: ${result.mostSimilar.similarity}`);
}
```

### Cosine Similarity

```javascript
const { createEmbedding, cosineSimilarity } = require('./embedding_example');

async function similarityExample() {
  const text1 = "The cat is on the mat";
  const text2 = "A cat sits on the mat";
  
  const emb1 = await createEmbedding(text1);
  const emb2 = await createEmbedding(text2);
  
  const similarity = cosineSimilarity(emb1.embedding, emb2.embedding);
  console.log(`Similarity: ${similarity}`);
}
```

## Running Examples

### Run the main example:
```bash
npm start
```

### Run the test:
```bash
npm test
```

## API Reference

### `createEmbedding(text, model)`

Creates an embedding vector for a single text.

**Parameters:**
- `text` (string): The text to embed
- `model` (string, optional): Model to use (default: 'claude-3-sonnet-20240229')

**Returns:**
- `Object` with properties:
  - `embedding`: Array of numbers (the embedding vector)
  - `dimensions`: Number of dimensions
  - `model`: Model used
  - `usage`: API usage information

### `createBatchEmbeddings(texts, model)`

Creates embeddings for multiple texts.

**Parameters:**
- `texts` (string[]): Array of texts to embed
- `model` (string, optional): Model to use

**Returns:**
- `Array` of objects, each containing the text and its embedding

### `cosineSimilarity(embedding1, embedding2)`

Calculates cosine similarity between two embedding vectors.

**Parameters:**
- `embedding1` (number[]): First embedding vector
- `embedding2` (number[]): Second embedding vector

**Returns:**
- `number`: Similarity score between -1 and 1

### `findMostSimilar(queryText, candidateTexts, model)`

Finds the most similar text from a list of candidates.

**Parameters:**
- `queryText` (string): The query text
- `candidateTexts` (string[]): Array of candidate texts
- `model` (string, optional): Model to use

**Returns:**
- `Object` with properties:
  - `query`: Original query text
  - `mostSimilar`: Most similar text with similarity score
  - `allSimilarities`: Array of all candidates with their similarity scores

## Available Models

- `claude-3-sonnet-20240229` (default) - 4096 dimensions
- `claude-3-haiku-20240307` - 4096 dimensions
- `claude-3-opus-20240229` - 4096 dimensions

## Error Handling

The functions include proper error handling for:
- Invalid API keys
- Network errors
- Rate limiting
- Invalid input parameters

## Cost Considerations

- Claude Sonnet embeddings cost approximately $0.00015 per 1K tokens
- Each embedding request includes input tokens
- Consider batching requests for efficiency

## Examples Output

When you run the examples, you'll see output like:

```
=== Claude Sonnet Embedding Examples ===

1. Creating single text embedding:
Text: "The quick brown fox jumps over the lazy dog"
Dimensions: 4096
Model: claude-3-sonnet-20240229
First 5 values: [0.123, -0.456, 0.789, -0.321, 0.654...]
Usage: {"input_tokens":15,"output_tokens":4096}

2. Creating batch embeddings:
Created 4 embeddings

3. Finding most similar text:
Query: "What is artificial intelligence?"
Most similar: "AI is the simulation of human intelligence in machines"
Similarity score: 0.8923
```

## Troubleshooting

### Common Issues:

1. **"API key not found"**: Make sure you've set `ANTHROPIC_API_KEY` in your `.env` file
2. **"Rate limit exceeded"**: Wait a moment and try again, or implement retry logic
3. **"Invalid model"**: Check that you're using a valid model name

### Getting Help:

- Check the [Anthropic API documentation](https://docs.anthropic.com/)
- Verify your API key is valid in the [Anthropic Console](https://console.anthropic.com/)
- Ensure you have sufficient API credits

## License

MIT License - feel free to use this code in your projects!