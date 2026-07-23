import { Router } from "express";
import fetch from "node-fetch"; // Assuming using native fetch or node-fetch

const router = Router();

// /api/ai/chat
router.post("/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    
    // Ensure you have an API key in .env, e.g., GROQ_API_KEY
    const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
    const baseURL = process.env.GROQ_API_KEY 
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const model = process.env.GROQ_API_KEY ? "llama3-8b-8192" : "gpt-3.5-turbo";

    if (!apiKey) {
      return res.status(500).json({ error: "No AI API key configured" });
    }

    const response = await fetch(baseURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return res.status(response.status).json({ error });
    }

    const data = await response.json();
    return res.json({ reply: data.choices[0].message.content });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// /api/ai/autocomplete
router.post("/autocomplete", async (req, res) => {
  try {
    const { code, cursorPosition } = req.body;
    
    const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
    const baseURL = process.env.GROQ_API_KEY 
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const model = process.env.GROQ_API_KEY ? "llama3-8b-8192" : "gpt-3.5-turbo";

    if (!apiKey) {
      return res.status(500).json({ error: "No AI API key configured" });
    }

    const prompt = `You are a code autocomplete engine. Please provide only the exact code completion that should follow the cursor position. Do not include any markdown, explanations, or surrounding backticks. Here is the code snippet:\n\n${code}\n\nContinue the code from this point.`;

    const response = await fetch(baseURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2,
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return res.status(response.status).json({ error });
    }

    const data = await response.json();
    const completion = data.choices[0].message.content.trim();
    return res.json({ completion });
  } catch (error: any) {
    console.error("AI Autocomplete Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
