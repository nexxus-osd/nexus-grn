
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

async function testGenerateImages() {
  console.log("Testing generateImages...");
  try {
    const response = await googleAI.models.generateImages({
      model: 'imagen-4.0-fast-generate-001',
      prompt: 'A futuristic city skyline, neon lights, 8k',
      config: {
        number_of_images: 1,
        aspect_ratio: '16:9'
      }
    });
    console.log("Success! Response keys:", Object.keys(response));
    if (response.generatedImages) {
        console.log("Generated Images count:", response.generatedImages.length);
        console.log("First image keys:", Object.keys(response.generatedImages[0]));
        console.log("First image content snippet:", response.generatedImages[0].image?.substring(0, 50));
    }
  } catch (e) {
    console.error("Error generateImages:", e);
    // Print full error object structure if possible
    if(e.response) console.error("Error Response:", JSON.stringify(e.response, null, 2));
  }
}

testGenerateImages();
