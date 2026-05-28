import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// Endpoint for the CV/AI Academic Advisor Chatbot
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API Key is not configured. Please add GEMINI_API_KEY in the Settings > Secrets panel." 
      });
    }

    // Set up chat with academic context
    const systemInstruction = 
      "You are an expert Computer Vision and Deep Learning mentor advising a college student on their mini-project " +
      "or lab assignment for 'Real-Time Object Detection and Tracking with OpenCV, YOLOv8, and Deep SORT'.\n" +
      "Your tone should be encouraging, highly educational, clear, and professional. Use markdown, " +
      "including bold key terms and formatting where helpful.\n" +
      "If the user asks you about code bugs (e.g., missing dependencies, tracking failures, empty frames, webcam errors), " +
      "diagnose step-by-step and provide concrete Python code snippets or command terminal calls to fix them.\n" +
      "Keep explanations high-quality, practical, and highly relevant to YOLOv8, Deep SORT, OpenCV, Kalman Filters, Hungarian Association, and Python computer vision.";

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text || "No response generated." });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// Serve static assets or mount Vite dev server
async function configureServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

configureServer();
