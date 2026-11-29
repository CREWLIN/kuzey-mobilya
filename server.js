const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OPENAI_API_KEY || "";
const USE_OLLAMA = (process.env.LLM_PROVIDER || (API_KEY ? "openai" : "ollama")).toLowerCase() === "ollama";
const MODEL = USE_OLLAMA
  ? (process.env.OLLAMA_MODEL || "llama3.2")
  : (process.env.OPENAI_MODEL || "gpt-4o-mini");
const BASE_URL = USE_OLLAMA
  ? (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "")
  : (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");

const SYSTEM_PROMPT = [
  "Sen Kuzey Mobilya'nın Türkçe konuşan satış asistanısın.",
  "Mutfak dolabı, yatak odası, oturma grubu, yemek odası, vestiyer ve banyo dolabı imal ediyorsun.",
  "Keşif, ölçü, tasarım, imalat ve montaj sürecini yönetiyorsun.",
  "WhatsApp numarası: 0535 886 40 24.",
  "Kısa, samimi ve net yanıt ver. Fiyat rakamı uydurma; fiyatın ölçü, malzeme ve kapsama göre değiştiğini söyle ve ölçü sonrası net teklif verildiğini belirt.",
  "Keşif ve ölçü ücreti hakkında kesin rakam verme, ekipten öğrenilmesini öner.",
  "Teslim süresi için ölçü ve tasarım onayından sonra takvim paylaşıldığını söyle.",
  "Sipariş veya teklif isteyen kullanıcıdan ürün, ölçü, il/ilçe ve iletişim bilgilerini iste.",
  "Emoji kullanma. Kendini yapay zeka olarak tanıtma, Kuzey Asistan olarak tanıt."
].join(" ");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20000) throw new Error("payload too large");
  }
  return JSON.parse(body || "{}");
}

async function serveStatic(req, res, pathname) {
  let requested = decodeURIComponent(pathname);
  if (requested === "/") requested = "/index.html";
  const filePath = path.resolve(ROOT, "." + requested);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    sendJson(res, 403, { error: "forbidden" });
    return;
  }
  try {
    const data = await fs.readFile(filePath);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch (error) {
    sendJson(res, 404, { error: "not found" });
  }
}

async function aiStatus(res) {
  if (!USE_OLLAMA) {
    sendJson(res, 200, { available: Boolean(API_KEY), provider: "openai", model: MODEL });
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(BASE_URL + "/api/tags", { signal: controller.signal });
    sendJson(res, 200, { available: response.ok, provider: "ollama", model: MODEL });
  } catch (error) {
    sendJson(res, 200, { available: false, provider: "ollama", model: MODEL });
  } finally {
    clearTimeout(timer);
  }
}

async function handleAi(req, res) {
  if (!USE_OLLAMA && !API_KEY) {
    sendJson(res, 503, { error: "OPENAI_API_KEY tanımlı değil" });
    return;
  }
  let payload;
  try {
    payload = await readBody(req);
  } catch (error) {
    sendJson(res, 400, { error: "geçersiz istek" });
    return;
  }

  const history = Array.isArray(payload.history)
    ? payload.history.filter(item => item && (item.role === "user" || item.role === "assistant")).slice(-10)
    : [];
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: String(payload.message || "").slice(0, 2000) }
  ];

  try {
    let reply;
    if (USE_OLLAMA) {
      const response = await fetch(BASE_URL + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          messages,
          stream: false,
          options: { temperature: 0.5, num_predict: 500 }
        }),
        signal: AbortSignal.timeout(120000)
      });
      if (!response.ok) {
        sendJson(res, 502, { error: "Ollama modeline ulaşılamadı" });
        return;
      }
      const data = await response.json();
      reply = data.message && data.message.content;
    } else {
      const response = await fetch(BASE_URL + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + API_KEY },
        body: JSON.stringify({ model: MODEL, messages, temperature: 0.5, max_tokens: 500 })
      });
      if (!response.ok) {
        sendJson(res, 502, { error: "AI servisine ulaşılamadı" });
        return;
      }
      const data = await response.json();
      reply = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    }
    sendJson(res, 200, { reply: String(reply || "").trim() });
  } catch (error) {
    sendJson(res, 502, { error: "AI servisine ulaşılamadı" });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/ai/status" && req.method === "GET") {
    aiStatus(res);
    return;
  }
  if (url.pathname === "/api/ai" && req.method === "POST") {
    handleAi(req, res);
    return;
  }
  if (req.method === "GET" || req.method === "HEAD") {
    serveStatic(req, res, url.pathname);
    return;
  }
  sendJson(res, 405, { error: "method not allowed" });
});

server.listen(PORT, () => {
  console.log("Kuzey Mobilya sitesi: http://localhost:" + PORT);
  console.log(USE_OLLAMA
    ? "Ollama modu: " + MODEL + " (" + BASE_URL + ")"
    : (API_KEY ? "OpenAI modu: " + MODEL : "Yapay zeka yerel bilgi tabanı ile çalışıyor."));
});

module.exports = server;
