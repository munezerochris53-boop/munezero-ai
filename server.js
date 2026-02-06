const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 SECURITY KEY (Render izayiha)
const APP_SECRET_KEY = process.env.APP_SECRET_KEY;

// 🔐 AI KEYS (Render izayiha)
const TEXT_API_KEY = process.env.TEXT_API_KEY;
const IMAGE_API_KEY = process.env.IMAGE_API_KEY;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// 🧪 TEST ROUTE
app.get("/", (req, res) => {
  res.send("Munezero AI backend is running ✅");
});

// 🤖 MAIN AI ENDPOINT
app.post("/ai/ask", async (req, res) => {

  // 🔐 Check app key
  const clientKey = req.headers["x-app-key"];
  if (clientKey !== APP_SECRET_KEY) {
    return res.status(403).json({ error: "Unauthorized app" });
  }

  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: "No question provided" });
  }

  try {
    const [text, images, youtube] = await Promise.all([
      textAI(question),
      imageAI(question),
      youtubeAI(question)
    ]);

    res.json({
      success: true,
      data: { text, images, youtube }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Munezero AI failed" });
  }
});

// 🧠 TEXT AI
async function textAI(prompt) {
  const res = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    },
    {
      headers: { Authorization: `Bearer ${TEXT_API_KEY}` }
    }
  );
  return res.data.choices[0].message.content;
}

// 🖼 IMAGE AI
async function imageAI(prompt) {
  const res = await axios.post(
    "https://api.openai.com/v1/images/generations",
    {
      prompt,
      n: 2,
      size: "512x512"
    },
    {
      headers: { Authorization: `Bearer ${IMAGE_API_KEY}` }
    }
  );
  return res.data.data.map(i => i.url);
}

// 📺 YOUTUBE SEARCH
async function youtubeAI(query) {
  const res = await axios.get(
    "https://www.googleapis.com/youtube/v3/search",
    {
      params: {
        key: YOUTUBE_API_KEY,
        q: query,
        part: "snippet",
        maxResults: 2
      }
    }
  );
  return res.data.items.map(v => ({
    title: v.snippet.title,
    videoId: v.id.videoId
  }));
}

// ▶️ START SERVER
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Munezero AI running on port " + PORT);
});
