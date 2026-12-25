import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Study Coach / Motivation endpoint
  app.post("/api/study-motivation", async (req, res) => {
    try {
      const { subject, goal, mood } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback motivation response if API key isn't set yet
        const defaultMotivations = [
          `Focusing on "${subject || "your studies"}" today! Every quiet minute spent studying compounds into mastery. Keep your posture relaxed and breathe deep.`,
          `Great effort on "${subject || "your session"}"! Remember that deep work happens in moments of calm focus. You've got this!`,
          `Consistency over intensity. Your dedication to "${goal || subject || "learning"}" will open incredible doors. Stay in the zone!`
        ];
        const randomMsg = defaultMotivations[Math.floor(Math.random() * defaultMotivations.length)];
        return res.json({ motivation: randomMsg, isFallback: true });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a gentle, encouraging AI Study Coach for a relaxing study music app. 
The user is studying: "${subject || "General Knowledge"}"
Current Study Goal: "${goal || "Stay focused"}"
Current Mood/Vibe: "${mood || "Relaxed"}"

Provide a short, deeply motivating, calm study tip or inspirational booster (2-3 sentences max). Keep tone serene, warm, reassuring, and empowering. No cheesy hype or shouting—just grounded, serene wisdom.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "Believe in your ability to learn step by step. Deep focus is your super power today.";
      return res.json({ motivation: text, isFallback: false });
    } catch (error) {
      console.error("Error generating motivation:", error);
      return res.json({
        motivation: "Every step forward, no matter how small, brings you closer to your goal. Keep listening to your rhythm.",
        isFallback: true
      });
    }
  });

  // Vite development middleware vs Static Production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Study Music App running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
