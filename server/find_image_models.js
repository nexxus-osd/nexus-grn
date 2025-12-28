
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

async function listModels() {
  try {
    const models = await googleAI.models.list();
    console.log("Searching for Image Generation models...");
    for await (const model of models) {
        if (model.name.includes('imagen') || (model.supportedGenerationMethods && (model.supportedGenerationMethods.includes('generateImages') || model.supportedGenerationMethods.includes('predict')))) {
            console.log(`FOUND: ${model.name}`);
            console.log(`   Methods: ${model.supportedGenerationMethods}`);
        }
    }
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
