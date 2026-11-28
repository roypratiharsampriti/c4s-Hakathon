const fs = require("fs");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");

/**
 * Rule-based fallback classifier used when Gemini API is unavailable or key is invalid.
 */
function fallbackClassify(description, zoneType) {
  const text = (description || "").toLowerCase();

  let category = "General Civic Issue";
  let department = "Municipal Administration";
  let confidence = 0.89;

  if (/pothole|road|asphalt|crack|drain|waterlog|sewer/.test(text)) {
    category = "Road Pothole & Drainage";
    department = "Public Works";
    confidence = 0.95;
  } else if (/garbage|trash|waste|dump|bin|smell|sanitation/.test(text)) {
    category = "Overflowing Garbage";
    department = "Sanitation";
    confidence = 0.96;
  } else if (/light|lamp|dark|pole|electric|wire/.test(text)) {
    category = "Streetlight Failure";
    department = "Electrical";
    confidence = 0.94;
  } else if (/water|pipe|leak|burst|tap/.test(text)) {
    category = "Water Pipe Leak";
    department = "Water Supply";
    confidence = 0.95;
  }

  let priority = "MEDIUM";
  if (/burst|live wire|collapse|accident|critical|danger/.test(text)) {
    priority = "CRITICAL";
  } else if (
    /flood|skid|dark|school|hospital|blocked|overflow/.test(text) ||
    zoneType === "School / Hospital Zone" ||
    zoneType === "Main Transit Corridor"
  ) {
    priority = "HIGH";
  }

  return {
    category,
    priority,
    ai_confidence: confidence,
    department,
    reason: `Classified via civic keyword & ${zoneType || "zone"} severity rules`,
    source: "fallback"
  };
}

/**
 * Runs multimodal AI triage using Gemini 2.5 Flash (text + optional image), falling back gracefully on error.
 */
async function analyzeGrievance({ description, zoneType, wardAddress, imagePath, mimeType }) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    return fallbackClassify(description, zoneType);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are CivicLens AI, a municipal grievance triage engine.
Analyze this citizen complaint and return ONLY valid JSON with these exact keys:
{
  "category": "one of: Road Pothole & Drainage | Overflowing Garbage | Streetlight Failure | Water Pipe Leak | General Civic Issue",
  "priority": "one of: CRITICAL | HIGH | MEDIUM | LOW",
  "ai_confidence": number between 0.70 and 0.99,
  "department": "one of: Public Works | Sanitation | Electrical | Water Supply | Municipal Administration",
  "reason": "one short sentence explaining priority and routing"
}

Complaint Description: ${description}
Zone Sensitivity: ${zoneType || "Not specified"}
Location/Ward: ${wardAddress || "Not specified"}`;

    const contents = [{ text: prompt }];
    if (imagePath && fs.existsSync(imagePath)) {
      const base64Data = fs.readFileSync(imagePath).toString("base64");
      contents.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: base64Data
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: { responseMimeType: "application/json" }
    });

    const parsed = JSON.parse(response.text);
    return {
      category: parsed.category || "General Civic Issue",
      priority: ["CRITICAL", "HIGH", "MEDIUM", "LOW"].includes(parsed.priority) ? parsed.priority : "MEDIUM",
      ai_confidence: Number(parsed.ai_confidence) || 0.92,
      department: parsed.department || "Municipal Administration",
      reason: parsed.reason || "AI multimodal analysis",
      source: "gemini"
    };
  } catch (err) {
    console.warn("Gemini triage failed, using fallback:", err.message);
    return fallbackClassify(description, zoneType);
  }
}

module.exports = { analyzeGrievance };
