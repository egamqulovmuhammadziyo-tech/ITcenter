const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const buildTelegramMessage = (payload) => {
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
};

export const onRequestOptions = async () =>
  new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });

export const onRequestPost = async (context) => {
  const { request, env } = context;

  let body = {};
  try {
    body = await request.json();
  } catch (_error) {
    return Response.json(
      {
        ok: false,
        message: "So'rov formati noto'g'ri.",
      },
      {
        status: 400,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  const { name, phone, address, course, message, source } = body;

  if (!name || !phone) {
    return Response.json(
      {
        ok: false,
        message: "Ism va telefon kiritilishi kerak.",
      },
      {
        status: 400,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return Response.json(
      {
        ok: false,
        message: "Telegram sozlamalari topilmadi.",
      },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: buildTelegramMessage({ name, phone, address, course, message, source }),
          parse_mode: "HTML",
        }),
      },
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      return Response.json(
        {
          ok: false,
          message: "Telegramga yuborishda xato bo'ldi.",
        },
        {
          status: 502,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    return Response.json(
      {
        ok: true,
        message: "So'rovingiz yuborildi. Tez orada siz bilan bog'lanamiz.",
      },
      {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  } catch (_error) {
    return Response.json(
      {
        ok: false,
        message: "Server xatosi. Keyinroq qayta urinib ko'ring.",
      },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }
};
