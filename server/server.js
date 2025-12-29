
const path = require('path');
// Resolve .env relative to this file to avoid cwd differences when starting the server
const envPath = path.resolve(__dirname, '../.env');
require('dotenv').config({ path: envPath });
// Diagnostic: report resolved path and presence (boolean) of expected env vars without printing secrets
console.log('Loading env from', envPath);
console.log('ENV DIAGNOSTIC:', {
    VITE_GEMINI_API_KEY: !!process.env.VITE_GEMINI_API_KEY,
    VITE_OPENAI_API_KEY: !!process.env.VITE_OPENAI_API_KEY,
    VITE_SUPABASE_URL: !!process.env.VITE_SUPABASE_URL
});
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const port = 3001;

// Initialize clients
const googleAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY });
const openai = new OpenAI({ apiKey: process.env.VITE_OPENAI_API_KEY });

const handleError = (res, error) => {
    console.error("AI Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
};

// 1. Text Generation
app.post('/api/ai/text', async (req, res) => {
    const { prompt, model, provider, systemInstruction, config, openaiKey } = req.body;
    try {
        let resultText = '';
        if (provider === 'openai') {
            const messages = [];
            if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
            messages.push({ role: "user", content: prompt });
            const client = openaiKey ? new OpenAI({ apiKey: openaiKey }) : openai;
            const response = await client.chat.completions.create({
                model: model || "gpt-4o",
                messages,
            });
            resultText = response.choices[0].message.content;
        } else {
            const geminiModel = model || 'gemini-2.0-flash-exp';
            try {
                const response = await googleAI.models.generateContent({
                    model: geminiModel,
                    contents: prompt,
                    config: { systemInstruction, ...config }
                });
                resultText = response.text();
            } catch (geminiError) {
                console.warn(`Gemini ${geminiModel} failed (${geminiError.message}), retrying with gemini-1.5-flash...`);
                // Fallback to simpler model
                const response = await googleAI.models.generateContent({
                    model: 'gemini-1.5-flash',
                    contents: prompt,
                    config: { systemInstruction, ...config }
                });
                resultText = response.text();
            }
        }
        res.json({ text: resultText });
    } catch (e) { handleError(res, e); }
});

// 2. Chat (Agents) - Added robust error handling
app.post('/api/ai/chat', async (req, res) => {
    const { history, message, model, provider, systemInstruction, openaiKey } = req.body;
    try {
        let resultText = '';
        if (provider === 'openai') {
            const messages = [];
            if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
            history.forEach(msg => messages.push({ 
                role: msg.role === 'model' || msg.role === 'agent' ? 'assistant' : 'user', 
                content: msg.text 
            }));
            messages.push({ role: "user", content: message });
            const client = openaiKey ? new OpenAI({ apiKey: openaiKey }) : openai;
            const response = await client.chat.completions.create({
                 model: model || "gpt-4o",
                 messages,
            });
            resultText = response.choices[0].message.content;
        } else {
            const geminiModel = model || 'gemini-2.0-flash-exp';
            const contents = history.map(msg => ({
                role: msg.role === 'agent' ? 'model' : msg.role,
                parts: [{ text: msg.text }]
            }));
            contents.push({ role: 'user', parts: [{ text: message }] });
            
            try {
                const response = await googleAI.models.generateContent({
                    model: geminiModel,
                    contents: contents,
                    config: { systemInstruction }
                });
                resultText = response.text();
            } catch (geminiError) {
                // Fallback to simpler model if Experimental fails
                console.warn(`Gemini ${geminiModel} failed (${geminiError.message}), retrying with gemini-1.5-flash...`);
                const response = await googleAI.models.generateContent({
                    model: 'gemini-1.5-flash',
                    contents: contents,
                    config: { systemInstruction }
                });
                resultText = response.text();
            }
        }
        res.json({ text: resultText });
    } catch (e) { handleError(res, e); }
});

// 3. Image Generation - Robust Implementation
app.post('/api/ai/image', async (req, res) => {
    const { prompt, model, provider, config, openaiKey } = req.body;
    try {
        let imageData = '';
        if (provider === 'openai') {
            const client = openaiKey ? new OpenAI({ apiKey: openaiKey }) : openai;
            const response = await client.images.generate({
                model: model || "dall-e-3",
                prompt: prompt, n: 1, size: "1024x1024", response_format: "b64_json"
            });
            imageData = `data:image/png;base64,${response.data[0].b64_json}`;
        } else {
             // Try multiple Gemini image models (prefer newer/faster) before falling back to OpenAI
            const tryModels = model ? [model] : ['imagen-4.0-fast-generate-001', 'imagen-3.0-generate-001', 'gemini-2.5-flash-image'];
            let geminiSuccess = false;
            for (const m of tryModels) {
                try {
                    console.log(`Attempting Gemini image model: ${m}`);
                    const response = await googleAI.models.generateImages({
                        model: m,
                        prompt: prompt,
                        config: {
                            number_of_images: 1,
                            aspect_ratio: config?.aspectRatio || '1:1',
                            ...config
                        }
                    });
                    if (response.generatedImages?.[0]?.image) {
                        const img = response.generatedImages[0].image;
                        const base64Str = typeof img === 'string' ? img : Buffer.from(img).toString('base64');
                        imageData = `data:image/png;base64,${base64Str}`;
                        geminiSuccess = true;
                        break;
                    }
                } catch (geminiErr) {
                    console.warn(`Gemini model ${m} failed: ${geminiErr?.message || geminiErr}`);
                    // try next model
                }
            }

                if (!geminiSuccess) {
                console.error('All Gemini image models failed.');
                // Fallback to OpenAI if key exists
                const client = openaiKey ? new OpenAI({ apiKey: openaiKey }) : openai;
                if (client) {
                     console.log("Falling back to OpenAI DALL-E 3...");
                     const response = await client.images.generate({
                        model: "dall-e-3", prompt, n: 1, size: "1024x1024", response_format: "b64_json"
                     });
                     imageData = `data:image/png;base64,${response.data[0].b64_json}`;
                } else {
                    throw new Error('No available image generation provider succeeded');
                }
            }
        }
        if (!imageData) throw new Error("No image generated");
        res.json({ image: imageData });
    } catch (e) { handleError(res, e); }
});

// 4. Audio
app.post('/api/ai/audio', async (req, res) => {
    const { prompt, model, provider, voice } = req.body;
    try {
         let audioData = '';
         if (provider === 'openai') {
             const mp3 = await openai.audio.speech.create({
                 model: model || "tts-1", voice: voice || "alloy", input: prompt,
             });
             audioData = Buffer.from(await mp3.arrayBuffer()).toString('base64');
         } else {
             const geminiModel = model || 'gemini-2.0-flash-exp';
             const response = await googleAI.models.generateContent({
                 model: geminiModel,
                 contents: [{ parts: [{ text: `Generate spoken audio for: ${prompt}` }] }],
                 config: { 
                     responseModalities: ['AUDIO'],
                     speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice || 'Zephyr' } } } 
                 }
             });
             // Helper for inline data extraction would differ per SDK version, keeping simple for now
              if (response.candidates?.[0]?.content?.parts) {
                 for (const part of response.candidates[0].content.parts) {
                   if (part.inlineData) { audioData = part.inlineData.data; break; }
                 }
             }
         }
         res.json({ audio: audioData });
    } catch (e) { handleError(res, e); }
});

app.listen(port, () => {
    console.log(`AI Backend running on http://localhost:${port}`);
});
