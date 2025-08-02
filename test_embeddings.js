const { createEmbedding, cosineSimilarity } = require('./embedding_example');

async function testBasicEmbedding() {
  try {
    console.log('Testing basic embedding functionality...\n');
    
    // Test single embedding
    const text = "Hello, this is a test sentence for embedding.";
    console.log(`Creating embedding for: "${text}"`);
    
    const result = await createEmbedding(text);
    console.log(`✅ Success! Embedding created with ${result.dimensions} dimensions`);
    console.log(`Model used: ${result.model}`);
    console.log(`First 3 values: [${result.embedding.slice(0, 3).join(', ')}...]`);
    console.log(`Usage: ${JSON.stringify(result.usage)}\n`);
    
    // Test cosine similarity
    const text1 = "The cat is on the mat";
    const text2 = "A cat sits on the mat";
    const text3 = "The weather is sunny today";
    
    console.log('Testing cosine similarity...');
    const emb1 = await createEmbedding(text1);
    const emb2 = await createEmbedding(text2);
    const emb3 = await createEmbedding(text3);
    
    const sim1 = cosineSimilarity(emb1.embedding, emb2.embedding);
    const sim2 = cosineSimilarity(emb1.embedding, emb3.embedding);
    
    console.log(`Similarity between "${text1}" and "${text2}": ${sim1.toFixed(4)}`);
    console.log(`Similarity between "${text1}" and "${text3}": ${sim2.toFixed(4)}`);
    console.log('✅ Similarity test completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\nMake sure you have:');
    console.log('1. Set your ANTHROPIC_API_KEY in the .env file');
    console.log('2. Installed dependencies with: npm install');
  }
}

testBasicEmbedding();