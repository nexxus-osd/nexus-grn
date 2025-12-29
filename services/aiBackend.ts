
const API_BASE_URL = 'http://localhost:3001/api/ai';

export const aiService = {
  generateText: async (prompt: string, provider: 'gemini'|'openai' = 'gemini', model?: string, systemInstruction?: string, config?: any) => {
    const response = await fetch(`${API_BASE_URL}/text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, provider, model, systemInstruction, config })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.text;
  },

  chat: async (history: any[], message: string, provider: 'gemini'|'openai' = 'gemini', model?: string, systemInstruction?: string) => {
    const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history, message, provider, model, systemInstruction })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.text;
  },

  generateImage: async (prompt: string, provider: 'gemini'|'openai' = 'gemini', model?: string, config?: any, openaiKey?: string) => {
    const body: any = { prompt, provider, model, config };
    if (openaiKey) body.openaiKey = openaiKey;
    const response = await fetch(`${API_BASE_URL}/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.image; // base64 or url
  },

  generateAudio: async (prompt: string, provider: 'gemini'|'openai' = 'gemini', model?: string, voice?: string) => {
    const response = await fetch(`${API_BASE_URL}/audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, provider, model, voice })
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.audio; // base64
  }
};
