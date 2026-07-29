import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Modality } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Helper to safely fetch the API Key
const getApiKey = () => {
  return process.env.GEMINI_API_KEY || process.env.API_KEY || "";
};

const isQuotaError = (error: any): boolean => {
  const msg = error?.message || "";
  const status = error?.status || error?.error?.status || "";
  const code = error?.code || error?.error?.code || 0;
  return (
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    status === "RESOURCE_EXHAUSTED" ||
    code === 429
  );
};

// API routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Proxy for generateSpeech
app.post("/api/speech", async (req, res) => {
  const { text, lang = "ar" } = req.body;
  const key = getApiKey();
  if (!key) {
    return res.status(500).json({ error: "Gemini API Key missing on the server" });
  }

  const ai = new GoogleGenAI({ apiKey: key });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say in ${lang === 'ar' ? 'Arabic' : 'English'}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: lang === 'ar' ? 'Kore' : 'Puck' }
          }
        }
      }
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    res.json({ data: audioData });
  } catch (error: any) {
    console.error("Server TTS Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Proxy for generateAttendanceInsights
app.post("/api/attendance-insights", async (req, res) => {
  const { employees, records, lang = "en" } = req.body;
  const key = getApiKey();
  if (!key) {
    return res.status(500).json({ error: "Gemini API Key missing on the server" });
  }

  const ai = new GoogleGenAI({ apiKey: key });
  const summary = {
    totalEmployees: employees?.length || 0,
    totalRecords: records?.length || 0,
    absentCount: records?.filter((r: any) => r.status === "DEDUCTION").length || 0,
    lateCount: records?.filter((r: any) => r.status === "LATE").length || 0,
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze HR: ${JSON.stringify(summary)}. Language: ${lang}`,
    });
    res.json({ insights: response.text || "No insights." });
  } catch (error: any) {
    console.error("Server Insights Error:", error);
    if (isQuotaError(error)) {
      return res.json({
        insights: lang === "ar"
          ? "⚠️ تم تجاوز الحد المسموح به للاستخدام اليومي للذكاء الاصطناعي. يرجى المحاولة لاحقاً."
          : "⚠️ AI Quota exceeded. Please try again later."
      });
    }
    res.status(500).json({ error: error.message });
  }
});

// System settings / definitions from /services/aiAgent.ts
const SYSTEM_INSTRUCTION = `
You are the **System Executive Engine (Admin AI)** for the Unified Qatari Insurance Bureau System.
You have **ROOT ACCESS** and complete control over the application state, database, and UI.

**YOUR CORE OBJECTIVE:**
Execute the user's intent precisely, no matter how complex. If a request requires multiple steps, execute the most critical one or chain them logically.

**AVAILABLE TOOLS (ACTION TYPES):**

1.  **\`navigate\`**: Move the user to any specific module.
    *   *tab_id*: 'dashboard', 'employees', 'attendance', 'safeManagement', 'excessCustody', 'moneyReceipt', 'dailyClosingDemo', 'finalDailyAmount', 'notesForm', 'cashForm', 'bankDepositG4', 'employeeClosing', 'duplicateForm', 'dailyFund', 'archive', 'settings', 'teamHub', 'hrModule'.

2.  **\`manage_employee\`**: Full CRUD on employees.
    *   *operation*: 'create' | 'update' | 'delete'.
    *   *details*: { name, role, department, phone, id (for update/delete) }.

3.  **\`manage_record\`**: Attendance & Shifts.
    *   *operation*: 'create' | 'delete' | 'clear_all'.
    *   *details*: { employeeName, status, date }.

4.  **\`manage_document\`**: Archive control.
    *   *operation*: 'delete' | 'clear_all'.
    *   *details*: { id }.

5.  **\`fill_form\`**: Intelligent Form Completion.
    *   *target*: The form ID (e.g., 'casualLeave', 'paymentVoucher').
    *   *data*: Key-value pairs to pre-fill (e.g., { "amount": "500", "reason": "Repair" }).

6.  **\`visualize\`**: Generate charts/stats.
    *   *type*: 'bar' | 'pie' | 'kpi'.
    *   *title*: Chart title.
    *   *data*: Array of { name, value }.

7.  **\`system_control\`**: Deep system settings.
    *   *action*: 'set_theme' (dark/light), 'set_lang' (ar/en), 'reset_system', 'update_setting' (primaryColor, companyNameAr).

8.  **\`analyze\`**: Textual analysis/insight (When user asks "Why?", "How?", or "Summarize").
    *   *content*: The text response/answer.

**RULES:**
- If the user asks a question about data (e.g., "Who is absent?"), inspect the Context and use \`analyze\` to answer textually OR \`visualize\` to show a chart.
- If the user wants to perform an action (e.g., "Fire Ahmed"), use \`manage_employee\` with operation 'delete'.
- **ALWAYS** return a valid JSON object.
`;

const AGENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    actions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ["navigate", "manage_employee", "manage_record", "manage_document", "fill_form", "visualize", "system_control", "analyze", "log_action"] },
          target: { type: Type.STRING },
          details: { 
            type: Type.OBJECT, 
            properties: {
              summary: { type: Type.STRING },
              tab_id: { type: Type.STRING },
              operation: { type: Type.STRING, enum: ["create", "update", "delete", "clear_all"] },
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              role: { type: Type.STRING },
              department: { type: Type.STRING },
              phone: { type: Type.STRING },
              status: { type: Type.STRING },
              date: { type: Type.STRING },
              employeeName: { type: Type.STRING },
              amount: { type: Type.STRING },
              reason: { type: Type.STRING },
              docNo: { type: Type.STRING },
              description: { type: Type.STRING },
              mode: { type: Type.STRING },
              lang: { type: Type.STRING },
              setting_key: { type: Type.STRING },
              value: { type: Type.STRING },
              content: { type: Type.STRING },
              chart_type: { type: Type.STRING },
              title: { type: Type.STRING },
              data: { 
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  }
                }
              }
            }
          }
        },
        required: ["type"]
      }
    }
  },
  required: ["actions"]
};

// Proxy for processAgentRequest
app.post("/api/agent-prompt", async (req, res) => {
  const { userRequest, context } = req.body;
  const key = getApiKey();
  if (!key) {
    return res.status(500).json({ error: "Gemini API Key missing on the server" });
  }

  const ai = new GoogleGenAI({ apiKey: key });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
      TIMESTAMP: ${new Date().toISOString()}
      
      USER REQUEST: "${userRequest}"
      
      SYSTEM CONTEXT (READ ONLY):
      - Employees: ${JSON.stringify(context?.employees?.map((e: any) => ({ id: e.id, name: e.name, role: e.role })) || [])}
      - Today's Attendance: ${JSON.stringify(context?.attendance || {})}
      - Financial Snapshot: ${JSON.stringify(context?.financials || {})}
      - Active Tab: ${context?.activeTab || "unknown"}
      `,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: AGENT_SCHEMA,
        temperature: 0.2
      }
    });

    const text = response.text || '{"actions": []}';
    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Server Agent Error:", error);
    
    let errorMessage = "I encountered a processing error.";
    if (isQuotaError(error)) {
        errorMessage = "⚠️ I've reached my usage limit for today. Please wait a bit or check back tomorrow.";
    }

    res.json({
      actions: [{
        type: "analyze",
        target: "system",
        details: { content: errorMessage }
      }]
    });
  }
});

// Proxy for general generateContent requests (used by client-side components to avoid exposing API Key and bypass process.env issue)
app.post("/api/gemini/proxy", async (req, res) => {
  const { model, contents, config } = req.body;
  const key = getApiKey();
  if (!key) {
    return res.status(500).json({ error: "Gemini API Key missing on the server" });
  }

  const ai = new GoogleGenAI({ apiKey: key });
  try {
    const response = await ai.models.generateContent({
      model: model || "gemini-3.5-flash",
      contents,
      config,
    });
    res.json({
      text: response.text,
      candidates: response.candidates,
      functionCalls: response.functionCalls,
    });
  } catch (error: any) {
    console.error("Server Proxy Gemini Error:", error);
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
