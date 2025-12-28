
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '../.env' });

const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

console.log("Keys on googleAI:", Object.keys(googleAI));
console.log("Keys on googleAI.models:", Object.keys(googleAI.models));
if (googleAI.images) console.log("Keys on googleAI.images:", Object.keys(googleAI.images));
