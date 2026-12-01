import Post from "../models/Post.js";
import User from "../models/User.js";

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash-lite",
  "gemini-3.5-flash"
];

async function callGemini(contents, systemInstruction) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const payload = {
        contents,
      };

      if (systemInstruction) {
        payload.systemInstruction = {
          parts: [{ text: systemInstruction }]
        };
      }

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }

      if (data.error) {
        lastError = new Error(data.error.message || `Gemini API error with ${model}`);
        // If model not found, overloaded, or rate-limited, try next model in fallback list
        if ([404, 429, 503].includes(data.error.code)) {
          continue;
        }
        throw lastError;
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to get response from Gemini API.");
}

export const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ message: "A valid message string is required." });
    }

    // 1. Fetch current projects & users from database for real-time contextual knowledge
    const [posts, users] = await Promise.all([
      Post.find().select("title text techStack githubRepoLink user createdAt").populate("user", "name").sort({ createdAt: -1 }).limit(20).lean(),
      User.find().select("name email bio techStack createdAt").limit(20).lean()
    ]);

    const projectsSummary = posts.map(p => (
      `- Title: "${p.title}" (ID: ${p._id})
  Author: ${p.user?.name || "Anonymous"} (Profile ID: ${p.user?._id || ""})
  Tech Stack: ${(p.techStack || []).join(", ") || "General"}
  GitHub: ${p.githubRepoLink || "None"}
  Summary: ${(p.text || "").slice(0, 160)}...`
    )).join("\n\n");

    const usersSummary = users.map(u => (
      `- ${u.name} (Profile ID: ${u._id}) | Tech: ${(u.techStack || []).join(", ") || "Fullstack"} | Bio: ${u.bio || "Active builder"}`
    )).join("\n");

    const systemInstruction = `You are "DevCollab AI Copilot", an intelligent, high-energy developer assistant built natively into the DevCollab platform.
DevCollab is a modern social collaboration ecosystem where developers showcase cutting-edge projects, find collaborators, share code, and discuss software architecture.

Current Projects in the DevCollab catalog:
${projectsSummary}

Registered Developers on DevCollab:
${usersSummary}

Guidelines for your responses:
1. Always be helpful, concise, enthusiastic, and technically accurate.
2. When mentioning or recommending any project, use Markdown links to the project page: [Project Title](/posts/PROJECT_ID).
3. When mentioning or recommending any developer, use Markdown links to their profile: [Developer Name](/profile/USER_ID).
4. You can answer general coding, architecture, tech stack advice, and specific questions about the projects and builders on DevCollab.
5. Keep answers formatted nicely with bullet points, code snippets, or bold highlights when appropriate.`;

    // Format chat history for Gemini contents format
    const contents = [];

    // Add prior turns if provided
    for (const h of history.slice(-6)) { // Keep last 6 messages for context
      if (h.role === "user" || h.role === "assistant" || h.role === "model") {
        contents.push({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.content || h.text || "" }]
        });
      }
    }

    // Add current user prompt
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const reply = await callGemini(contents, systemInstruction);

    return res.json({ reply });
  } catch (error) {
    console.error("AI Chat Error:", error);
    return res.status(500).json({
      message: error.message || "Failed to process AI chat request"
    });
  }
};
