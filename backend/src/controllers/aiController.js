import axios from 'axios';

const SYSTEM_PROMPT = `You are TradeSense AI, a careful financial-market education assistant. Answer using only the market context supplied by the user. Be concise and explain uncertainty. Never claim a guaranteed return, never present a BUY/SELL/WAIT signal as financial advice, and do not invent news or prices. If the context is incomplete, say what is missing.`;
const GEMINI_MODEL = 'gemini-3.8-flash';

export const chatWithAi = async (req, res) => {
  const { message, context = {} } = req.body;
  if (!message || !String(message).trim()) {
    return res.status(400).json({ message: 'A question is required.' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: 'Gemini is not configured. Add GEMINI_API_KEY to the backend environment.' });
  }

  try {
    let response;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`, {
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{
            role: 'user',
            parts: [{ text: `Market context:\n${JSON.stringify(context, null, 2)}\n\nQuestion: ${String(message).trim()}` }],
          }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000,
        });
        break;
      } catch (error) {
        if (error.response?.status !== 503 || attempt === 2) throw error;
        await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 1500));
      }
    }

    const answer = response.data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!answer) return res.status(502).json({ message: 'Gemini returned an empty response.' });
    return res.json({ answer, model: GEMINI_MODEL });
  } catch (error) {
    console.error('Gemini chat failed:', error.response?.data || error.message);
    const status = [429, 503].includes(error.response?.status) ? 503 : 502;
    return res.status(status).json({ message: status === 503 ? 'Gemini is temporarily busy. Please try again in a moment.' : 'The AI assistant is temporarily unavailable. Please try again.' });
  }
};
