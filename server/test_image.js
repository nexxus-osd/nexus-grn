
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

async function testImage() {
  console.log("Testing Image Generation...");

  const modelName = 'imagen-3.0-generate-001'; 
  // also try 'imagen-4.0-generate-001'

  try {
    console.log(`Trying generateImage with ${modelName}...`);
    // Hypothetical method
    if (googleAI.models.generateImage) {
        const res = await googleAI.models.generateImage({
            model: modelName,
            prompt: "A cat"
        });
        console.log("Success generateImage:", res);
    } else {
        console.log("googleAI.models.generateImage does not exist.");
    }

  } catch (e) {
    console.error("Error generateImage:", e.message);
  }
}

testImage();
