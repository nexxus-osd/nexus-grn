
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

async function listModels() {
  try {
    const models = await googleAI.models.list();
    console.log("Available Models:");
    for await (const model of models) {
        console.log(`- ${model.name} (${model.supportedGenerationMethods})`);
    }
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
