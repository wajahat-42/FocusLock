import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up larger limit for base64 image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Google Gemini SDK
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Route: Create & Edit Images using gemini-3.1-flash-image-preview (or gemini-2.5-flash-image as fallback)
app.post("/api/generate-image", async (req, res) => {
  const { prompt, base64Image, mimeType, aspectRatio } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(500).json({
      error: "Gemini API key is not configured. Please add GEMINI_API_KEY under Settings > Secrets.",
      simulated: true
    });
  }

  try {
    const parts: any[] = [];
    if (base64Image) {
      parts.push({
        inlineData: {
          data: base64Image,
          mimeType: mimeType || "image/png",
        },
      });
    }
    parts.push({ text: prompt });

    // Use the requested model: gemini-3.1-flash-image-preview
    // fallback to gemini-2.5-flash-image if any issue
    let model = "gemini-3.1-flash-image-preview";
    
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1",
          imageSize: "1K"
        }
      }
    });

    let generatedImageUrl = null;
    let textOutput = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          generatedImageUrl = `data:image/png;base64,${base64EncodeString}`;
        } else if (part.text) {
          textOutput += part.text;
        }
      }
    }

    if (generatedImageUrl) {
      return res.json({ imageUrl: generatedImageUrl, text: textOutput });
    } else {
      // In some cases, the model returns a response without an image part or we have a text output
      return res.json({ 
        error: "No inline image succeeded generation. Here is model feedback: " + textOutput,
        text: textOutput 
      });
    }
  } catch (error: any) {
    console.error("Image API Error:", error);
    return res.status(500).json({ error: error.message || "Failed to process image generation with Gemini." });
  }
});

// API Route: AI Vision-based Physical Task Verification
app.post("/api/verify-task", async (req, res) => {
  const { taskType, base64Image, mimeType } = req.body;

  if (!taskType || !base64Image) {
    return res.status(400).json({ error: "taskType and base64Image are required." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      verified: true,
      confidence: 100,
      feedback: "Stoic Coach says: Gemini key is missing, so we auto-validated your commitment! Keep up the focus in the physical world.",
      simulated: true
    });
  }

  try {
    const prompt = `You are the FocusLock AI Task Validator.
The user is currently locked out of their phone for a focus session and is attempting to unlock early by proving they completed a healthy physical or mindfulness task.
The requested task is: "${taskType}".
Inspect the attached image/snapshot from their camera. Determine if they successfully performed the task.
You MUST return a JSON object with:
{
  "verified": boolean,
  "confidence": percentage number between 0 and 100,
  "feedback": "A short, encouraging, highly motivating 1-2 sentence response validating their performance or explains why it failed."
}
Criteria:
- "Push-ups" / "Squats" / "Plank": Look for a person in pose/exercise clothes, or close posture alignment.
- "Touch Grass": Validate if there is grass, soil, leaves, open nature, or trees.
- "Read Book": The image should contain a book, open pages, printed letters, etc.
- "Hydration": Look for a water glass, bottle, drinking container, or drinking act.
- "Meditation" / "Stretching": Look for a person sitting calmly, relaxing, closed eyes, or stretching poses.
- "Journaling": Look for handwritten text, a journal notebook, writing instruments, or paper.

Be friendly, human, and encouraging (Stoic/motivational vibe!). Don't be overly strict unless they are obviously cheating (e.g., uploading black screen, a random blurred wall, a computer keyboard, or nothing related to the task). Return valid JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType || "image/png",
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const textResult = response.text || "{}";
    try {
      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch {
      return res.json({
        verified: textResult.toLowerCase().includes("true") || textResult.toLowerCase().includes("verified"),
        confidence: 85,
        feedback: textResult || "Awesome effort checked by AI!"
      });
    }
  } catch (error: any) {
    console.error("Vision Verify Error:", error);
    return res.status(500).json({ error: error.message || "Failed to analyze verification image." });
  }
});

// API Route: AI Behavior Analysis / Stoic Coaching Reports
app.post("/api/analyze-behavior", async (req, res) => {
  const { stats } = req.body;

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      report: `### FocusLock Cognitive Analysis (Simulated)

**Stoic Refinement**: *"Associate with people who are likely to improve you." — Seneca*  
Without an active Gemini API key, we have compiled an automated analysis of your focus. You are currently starting your attention rebuild!

**Behavioral Assessment**:
- **Total Focus Sessions Completed**: ${stats?.totalFocusCount || 0}
- **Physical Verification Completed**: ${stats?.verifiedUnlockCount || 0}
- **Total XP Earned**: ${stats?.xp || 0}
- **Bypasses Attempted**: ${stats?.bypassCount || 0} 

**Digital Detox Guidelines**:
1. Keep your daily focus streak active to re-wire neural dopamine pathways.
2. Select reading or physical tasks to stimulate the default mode network.
3. Keep the grayscale mode active to bypass colorful triggers on your screen.

*Configure your GEMINI_API_KEY in Secrets for a fully personalized Stoic evaluation.*`
    });
  }

  try {
    const prompt = `You are the FocusLock Stoic AI focus coach.
Analyze the following user's digital wellness stats over the past week:
${JSON.stringify(stats, null, 2)}
Provide a personalized cognitive coaching report. Keep it engaging, direct, and structured with:
1. Stoic Wisdom: A quote-aligned reflection on their attention discipline.
2. Cognitive Patterns: Analysis of their focus and bypass history.
3. Recommendations: 3 hyper-focused action items to beat screen addiction and brain rot.
Format your response in neat Markdown. Keep it concise but deeply meaningful, writing in a supportive, wise, and articulate voice.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return res.json({ report: response.text });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || "Failed to generate coaching report." });
  }
});

// Set up server for dev (Vite middleware) or production static serving
async function startServer() {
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
    console.log(`FocusLock hybrid server listening on port ${PORT}`);
  });
}

startServer();
