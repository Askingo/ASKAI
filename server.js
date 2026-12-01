require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

function requireConfigured(value, feature) {
  if (!value) {
    const err = new Error(`${feature} henüz yapılandırılmadı. Sunucu .env dosyasına ilgili servis adresi ve API anahtarı eklenmeli.`);
    err.status = 501;
    throw err;
  }
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    app: "ASKAI",
    configured: {
      chat: Boolean(process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.CHAT_MODEL),
      image: Boolean(process.env.IMAGE_API_URL && process.env.IMAGE_API_KEY),
      video: Boolean(process.env.VIDEO_API_URL && process.env.VIDEO_API_KEY)
    }
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    requireConfigured(process.env.AI_API_KEY, "Sohbet");
    requireConfigured(process.env.CHAT_MODEL, "Sohbet modeli");
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    if (!messages.length) return res.status(400).json({ error: "Mesaj bulunamadı." });

    const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.CHAT_MODEL,
        messages: messages.slice(-20),
        temperature: 0.7
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Yapay zekâ servisi yanıt vermedi." });
    res.json({ text: data.choices?.[0]?.message?.content || "Yanıt alınamadı." });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Sunucu hatası." });
  }
});

async function callMediaProvider(url, key, payload, feature) {
  requireConfigured(url, feature + " servisi");
  requireConfigured(key, feature + " API anahtarı");
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.message || `${feature} üretimi başarısız.`);
  return data;
}

app.post("/api/image", async (req, res) => {
  try {
    const prompt = String(req.body.prompt || "").trim();
    if (!prompt) return res.status(400).json({ error: "Bir görsel açıklaması yaz." });
    const data = await callMediaProvider(process.env.IMAGE_API_URL, process.env.IMAGE_API_KEY, { prompt }, "Fotoğraf");
    res.json({ url: data.url || null, b64_json: data.b64_json || null });
  } catch (e) {
    res.status(501).json({ error: e.message });
  }
});

app.post("/api/video", async (req, res) => {
  try {
    const prompt = String(req.body.prompt || "").trim();
    if (!prompt) return res.status(400).json({ error: "Bir video açıklaması yaz." });
    const payload = { prompt };
    if (req.body.image_url) payload.image_url = req.body.image_url;
    const data = await callMediaProvider(process.env.VIDEO_API_URL, process.env.VIDEO_API_KEY, payload, "Video");
    res.json({ url: data.url || null, status: data.status || "submitted" });
  } catch (e) {
    res.status(501).json({ error: e.message });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`ASKAI çalışıyor: http://localhost:${PORT}`));
