const path = require("path");
const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildTelegramMessage(payload) {
  const lines = [
    "<b>Yangi Lead</b>",
    "",
    `<b>Ism:</b> ${escapeHtml(payload.name)}`,
    `<b>Telefon:</b> ${escapeHtml(payload.phone)}`,
    `<b>Manzil:</b> ${escapeHtml(payload.address || "Kiritilmagan")}`,
    `<b>Kurs:</b> ${escapeHtml(payload.course || "Tanlanmagan")}`,
    `<b>Manba:</b> ${escapeHtml(payload.source || "Website")}`,
  ];

  if (payload.message) {
    lines.push(`<b>Izoh:</b> ${escapeHtml(payload.message)}`);
  }

  return lines.join("\n");
}

app.post("/api/leads", async (req, res) => {
  const { name, phone, address, course, message, source } = req.body ?? {};

  if (!name || !phone) {
    return res.status(400).json({
      ok: false,
      message: "Ism va telefon kiritilishi kerak.",
    });
  }

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return res.status(500).json({
      ok: false,
      message: "Server sozlanmagan. TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID yo'q.",
    });
  }

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: buildTelegramMessage({ name, phone, address, course, message, source }),
          parse_mode: "HTML",
        }),
      },
    );

    const telegramResult = await telegramResponse.json();

    if (!telegramResponse.ok || !telegramResult.ok) {
      return res.status(502).json({
        ok: false,
        message: "Telegramga yuborishda xato bo'ldi.",
        details: telegramResult.description || "Unknown Telegram error",
      });
    }

    return res.json({
      ok: true,
      message: "So'rovingiz yuborildi. Tez orada siz bilan bog'lanamiz.",
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Server xatosi. Keyinroq qayta urinib ko'ring.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
