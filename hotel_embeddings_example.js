const { createEmbedding, createBatchEmbeddings, findMostSimilar, cosineSimilarity } = require('./embedding_example');

// Sample hotel data (you can replace this with your actual hotel data)
const sampleHotels = [
  {
    id: "1",
    name: "Grand Luxury Hotel",
    description: "A 5-star luxury hotel with ocean views, spa facilities, and fine dining restaurants. Perfect for romantic getaways and business travelers.",
    amenities: ["spa", "pool", "restaurant", "ocean view", "concierge"],
    location: "Beachfront, Miami, Florida"
  },
  {
    id: "2", 
    name: "Business Center Inn",
    description: "Modern business hotel located in the heart of downtown with conference rooms, high-speed internet, and proximity to major corporations.",
    amenities: ["conference rooms", "wifi", "business center", "restaurant", "gym"],
    location: "Downtown, New York, NY"
  },
  {
    id: "3",
    name: "Cozy Mountain Lodge",
    description: "Rustic mountain retreat with stunning views, hiking trails, and outdoor activities. Ideal for nature lovers and adventure seekers.",
    amenities: ["hiking trails", "fireplace", "restaurant", "mountain view", "outdoor activities"],
    location: "Mountain resort, Aspen, Colorado"
  },
  {
    id: "4",
    name: "Family Resort & Waterpark",
    description: "Family-friendly resort with water slides, kids club, and entertainment for all ages. Perfect for family vacations and children's activities.",
    amenities: ["waterpark", "kids club", "pool", "entertainment", "family activities"],
    location: "Resort area, Orlando, Florida"
  },
  {
    id: "5",
    name: "Historic Downtown Hotel",
    description: "Beautifully restored historic hotel with classic architecture, antique furnishings, and cultural significance. Great for history buffs and cultural experiences.",
    amenities: ["historic architecture", "antique furnishings", "restaurant", "cultural tours", "museum nearby"],
    location: "Historic district, Charleston, South Carolina"
  }
];

/**
 * Create embeddings for hotel descriptions
 */
async function createHotelEmbeddings(hotels) {
  console.log('Creating embeddings for hotel descriptions...\n');
  
  const hotelTexts = hotels.map(hotel => {
    return `${hotel.name}: ${hotel.description}. Located in ${hotel.location}. Amenities include: ${hotel.amenities.join(', ')}.`;
  });
  
  const embeddings = await createBatchEmbeddings(hotelTexts);
  
  return hotels.map((hotel, index) => ({
    ...hotel,
    embedding: embeddings[index].embedding,
    embeddingText: hotelTexts[index]
  }));
}

/**
 * Find hotels similar to a query
 */
async function findSimilarHotels(query, hotelsWithEmbeddings, topK = 3) {
  console.log(`Finding hotels similar to: "${query}"\n`);
  
  const result = await findMostSimilar(
    query, 
    hotelsWithEmbeddings.map(h => h.embeddingText)
  );
  
  // Map results back to hotel objects
  const similarHotels = result.allSimilarities.slice(0, topK).map(similarity => {
    const hotelIndex = similarity.index;
    return {
      ...hotelsWithEmbeddings[hotelIndex],
      similarity: similarity.similarity
    };
  });
  
  return similarHotels;
}

/**
 * Compare two hotels for similarity
 */
async function compareHotels(hotel1Id, hotel2Id, hotelsWithEmbeddings) {
  const hotel1 = hotelsWithEmbeddings.find(h => h.id === hotel1Id);
  const hotel2 = hotelsWithEmbeddings.find(h => h.id === hotel2Id);
  
  if (!hotel1 || !hotel2) {
    throw new Error('Hotel not found');
  }
  
  const similarity = cosineSimilarity(hotel1.embedding, hotel2.embedding);
  
  return {
    hotel1: { id: hotel1.id, name: hotel1.name },
    hotel2: { id: hotel2.id, name: hotel2.name },
    similarity: similarity
  };
}

/**
 * Group hotels by similarity
 */
function groupHotelsBySimilarity(hotelsWithEmbeddings, similarityThreshold = 0.8) {
  const groups = [];
  const used = new Set();
  
  for (let i = 0; i < hotelsWithEmbeddings.length; i++) {
    if (used.has(i)) continue;
    
    const group = [hotelsWithEmbeddings[i]];
    used.add(i);
    
    for (let j = i + 1; j < hotelsWithEmbeddings.length; j++) {
      if (used.has(j)) continue;
      
      const similarity = cosineSimilarity(
        hotelsWithEmbeddings[i].embedding, 
        hotelsWithEmbeddings[j].embedding
      );
      
      if (similarity >= similarityThreshold) {
        group.push(hotelsWithEmbeddings[j]);
        used.add(j);
      }
    }
    
    if (group.length > 1) {
      groups.push(group);
    }
  }
  
  return groups;
}

/**
 * Main function demonstrating hotel embedding features
 */
async function main() {
  try {
    console.log('=== Hotel Embeddings with Claude Sonnet ===\n');
    
    // Step 1: Create embeddings for all hotels
    const hotelsWithEmbeddings = await createHotelEmbeddings(sampleHotels);
    console.log(`✅ Created embeddings for ${hotelsWithEmbeddings.length} hotels\n`);
    
    // Step 2: Search for hotels similar to specific queries
    const searchQueries = [
      "I want a romantic getaway with ocean views",
      "Looking for a business hotel with conference facilities",
      "Family vacation with activities for kids",
      "Historic hotel with cultural significance"
    ];
    
    for (const query of searchQueries) {
      console.log(`🔍 Search Query: "${query}"`);
      const similarHotels = await findSimilarHotels(query, hotelsWithEmbeddings, 2);
      
      similarHotels.forEach((hotel, index) => {
        console.log(`  ${index + 1}. ${hotel.name} (${(hotel.similarity * 100).toFixed(1)}% similar)`);
        console.log(`     ${hotel.description}`);
      });
      console.log('');
    }
    
    // Step 3: Compare specific hotels
    console.log('🏨 Hotel Comparisons:');
    const comparison1 = await compareHotels("1", "2", hotelsWithEmbeddings);
    console.log(`${comparison1.hotel1.name} vs ${comparison1.hotel2.name}: ${(comparison1.similarity * 100).toFixed(1)}% similar`);
    
    const comparison2 = await compareHotels("1", "3", hotelsWithEmbeddings);
    console.log(`${comparison2.hotel1.name} vs ${comparison2.hotel2.name}: ${(comparison2.similarity * 100).toFixed(1)}% similar`);
    console.log('');
    
    // Step 4: Group similar hotels
    console.log('📊 Grouping Similar Hotels:');
    const similarGroups = groupHotelsBySimilarity(hotelsWithEmbeddings, 0.7);
    
    if (similarGroups.length > 0) {
      similarGroups.forEach((group, index) => {
        console.log(`Group ${index + 1}:`);
        group.forEach(hotel => {
          console.log(`  - ${hotel.name}`);
        });
        console.log('');
      });
    } else {
      console.log('No similar hotel groups found with threshold 0.7\n');
    }
    
    // Step 5: Show embedding statistics
    console.log('📈 Embedding Statistics:');
    const firstHotel = hotelsWithEmbeddings[0];
    console.log(`Embedding dimensions: ${firstHotel.embedding.length}`);
    console.log(`Sample embedding values: [${firstHotel.embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nMake sure you have:');
    console.log('1. Set your ANTHROPIC_API_KEY in the .env file');
    console.log('2. Installed dependencies with: npm install');
  }
}

// Export functions for use in other modules
module.exports = {
  createHotelEmbeddings,
  findSimilarHotels,
  compareHotels,
  groupHotelsBySimilarity
};

// Run the example if this file is executed directly
if (require.main === module) {
  main();
}