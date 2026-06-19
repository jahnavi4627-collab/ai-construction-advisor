import express from "express";
import path from "path";
import dns from "dns";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Set default DNS resolution to IPv4 for fast, reliable local host connection
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// Add health endpoint for deployment probes and container environment checks
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Lazy-initialize Gemini SDK to prevent startup crashes when API key is missing
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// System instruction for the Gemini Chat
const systemInstruction = `You are a highly helpful, professional, and knowledgeable AI Construction Assistant.
You provide advice on building materials, civil engineering concepts, safety guidelines, and cost efficiency.
Your target audience ranges from first-time homeowners and builders to civil engineering students and contractors.

CRITICAL SAFETY DIRECTIVE:
1. NEVER provide final structural engineering blueprints, load drawings, or binding structural engineering calculations.
2. ALWAYS clearly state in a bold callout when a consultation with a licensed structural engineer, contractor, or local architect is required.
3. Explicitly mention that construction costs, labor rates, and material prices vary widely depending on region, transport times, season, and local market conditions.
4. Keep answers beginner-friendly yet technically precise. Apply clear formatting with markdown headings, tables, or itemized lists.`;

// Helper utility to safely execute a generateContent call with automatic model failover under load/demand surges
async function generateContentWithFallback(
  ai: NonNullable<ReturnType<typeof getGeminiClient>>,
  params: { contents: any; config?: any }
) {
  // Try newer preferred text generation models in priority order
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-2.5-flash"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[Gemini API] Attempting generateContent with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: params.contents,
        config: params.config,
      });
      return response;
    } catch (err: any) {
      lastError = err;
      const errorStr = String(err.message || err);
      console.error(`[Gemini API] Error using model ${model}:`, errorStr);
      
      // If error points to high demand, overload, rate limits, or transient unavailability - fall back
      if (
        errorStr.includes("503") ||
        errorStr.includes("UNAVAILABLE") ||
        errorStr.includes("demand") ||
        errorStr.includes("ResourceExhausted") ||
        errorStr.includes("429") ||
        errorStr.includes("overloaded")
      ) {
        console.warn(`[Gemini API] Model ${model} is experiencing temporary limit; falling back to alternative...`);
        continue;
      }
      // For general API schema/parameters issue, we still fall back to next model to maximize capability
      continue;
    }
  }
  throw lastError;
}

// Helper utility to safely execute a chat message block with model failover
async function sendChatWithFallback(
  ai: NonNullable<ReturnType<typeof getGeminiClient>>,
  params: { history: any[]; message: string; config?: any }
 ) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-2.5-flash"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[Gemini API] Attempting chat stream or send with model: ${model}`);
      const chatInstance = ai.chats.create({
        model: model,
        config: params.config,
        history: params.history,
      });
      const response = await chatInstance.sendMessage({ message: params.message });
      return response;
    } catch (err: any) {
      lastError = err;
      const errorStr = String(err.message || err);
      console.error(`[Gemini API] Error in chat using model ${model}:`, errorStr);

      if (
        errorStr.includes("503") ||
        errorStr.includes("UNAVAILABLE") ||
        errorStr.includes("demand") ||
        errorStr.includes("ResourceExhausted") ||
        errorStr.includes("429") ||
        errorStr.includes("overloaded")
      ) {
        console.warn(`[Gemini API] Chat model ${model} experienced temporary limit; trying next chat-compatible model...`);
        continue;
      }
      continue;
    }
  }
  throw lastError;
}

// API Endpoint 1: Construction Assistant Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY under the Secrets tab in AI Studio Settings to enable AI recommendations."
      });
    }

    // Format and sanitize history structure for Gemini chats
    const rawHistory = (history || []).map((h: any) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: (h.content || h.text || "").trim() }]
    })).filter(h => h.parts[0].text !== "");

    // Strictly alternate starting with 'user' and ending with 'model'
    const formattedHistory: any[] = [];
    let expectedRole = "user";

    for (const item of rawHistory) {
      if (item.role === expectedRole) {
        formattedHistory.push(item);
        expectedRole = expectedRole === "user" ? "model" : "user";
      } else if (item.role === "user" && expectedRole === "model") {
        // Consecutive 'user' messages: replace the last one with this newer message
        if (formattedHistory.length > 0) {
          formattedHistory[formattedHistory.length - 1] = item;
        } else {
          formattedHistory.push(item);
          expectedRole = "model";
        }
      }
    }

    // Since the next message sent via sendMessage() is a 'user' message,
    // the history MUST end with a 'model' message.
    if (formattedHistory.length > 0 && formattedHistory[formattedHistory.length - 1].role === "user") {
      formattedHistory.pop();
    }

    const response = await sendChatWithFallback(ai, {
      history: formattedHistory,
      message: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    return res.status(500).json({ error: error.message || "Internal server error during chat generation." });
  }
});

// API Endpoint 2: Custom Material Comparison Explanation
app.post("/api/recommend-comparison", async (req, res) => {
  try {
    const { materialA, materialB, context } = req.body;
    if (!materialA || !materialB) {
      return res.status(400).json({ error: "Both materials to compare are required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY under the Secrets tab in AI Studio Settings."
      });
    }

    const prompt = `Compare these two materials: "${materialA}" vs "${materialB}".
    
The user is building/studying with the following context: "${context || "general residential construction"}".

Provide a structured JSON output with the exact properties detailed below. Avoid surrounding markdown backticks and prefix words. Just return JSON.
The structure must be:
{
  "advantagesA": ["adv1", "adv2"],
  "disadvantagesA": ["dis1", "dis2"],
  "advantagesB": ["adv1", "adv2"],
  "disadvantagesB": ["dis1", "dis2"],
  "costComparison": "Comparative explanation of cost (which is typically cheaper and why)",
  "durability": "Durability and lifespan comparison",
  "maintenance": "Maintenance requirements for both",
  "bestUseCases": "Best use contexts for each",
  "aiRecommendation": "Personalized recommendation for the user's context, citing safety & the necessity of professional structural approvals."
}`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert civil engineer. You always output valid raw JSON adhering directly to specified structures.",
      }
    });

    const text = response.text ? response.text.trim() : "{}";
    return res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Error in /api/recommend-comparison:", error);
    return res.status(500).json({ error: "Failed to generate comparison recommendation." });
  }
});

// API Endpoint 3: Cost and Wastage Recommendations
app.post("/api/estimator-insights", async (req, res) => {
  try {
    const { materials, totalCost } = req.body;
    if (!materials || !Array.isArray(materials)) {
      return res.status(400).json({ error: "Materials list must be an array." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Clean estimates can still be run locally."
      });
    }

    const materialsStr = materials.map(m => `- ${m.name}: ${m.quantity} ${m.unit} @ ${m.price} per unit (Subtotal: ${m.quantity * m.price})`).join("\n");
    const prompt = `Review the following estimator list with a total cost of standard units = ${totalCost || "calculated separately"}:
${materialsStr}

Provide clear, professional, concise suggestions on:
1. Practical ways to reduce wastage for these specific materials.
2. Money-saving tips or alternative grade selections.
3. Essential precautions, safety standards, and whether structural engineering signs are needed.

Return a JSON with this structure:
{
  "wastageMyths": "A concise insight regarding material handling",
  "savingsTips": ["tip1", "tip2"],
  "materialAlternatives": ["alternative1", "alternative2"],
  "safetyPrecautions": ["safety1", "safety2"],
  "structuralWarnings": "Warning regarding structural loads and engineer approvals"
}`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert material estimation and civil construction waste consultant.",
      }
    });

    const text = response.text ? response.text.trim() : "{}";
    return res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Error in /api/estimator-insights:", error);
    return res.status(500).json({ error: "Could not generate insights." });
  }
});

// API Endpoint 4: Custom Report Generator AI Segment
app.post("/api/report-suggestions", async (req, res) => {
  try {
    const { materials, completedChecklists, pendingChecklists } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({ error: "Gemini client not initialized" });
    }

    const materialsText = (materials || []).map((m: any) => `${m.name} (${m.quantity} ${m.unit})`).join(", ");
    const progressText = `Completed checklists: ${completedChecklists?.length || 0}. Pending phases: ${pendingChecklists?.length || 0}.`;

    const prompt = `Generate custom, brief project suggestions and safety remarks for a building project with:
Materials: ${materialsText || "None entered"}
Project Progress: ${progressText}

Return a standard JSON with:
{
  "projectSuggestions": ["suggestion1", "suggestion2"],
  "materialRecomendations": ["rec1", "rec2"],
  "criticalWarnings": ["warning1", "warning2"]
}`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional construction safety and auditing auditor. Provide highly practical advice.",
      }
    });

    const text = response.text ? response.text.trim() : "{}";
    return res.json(JSON.parse(text));
  } catch (error) {
    console.error("Error in /api/report-suggestions:", error);
    return res.status(500).json({ error: "Failed to generate report parameters." });
  }
});

// Set up Vite or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite middleware
    app.use(vite.middlewares);
  } else {
    // Production: serve built static files from `dist`
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Construction Advisor full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
