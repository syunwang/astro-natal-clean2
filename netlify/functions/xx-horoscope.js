// netlify/functions/xx-horoscope.js
const ALLOWED_SIGNS = new Set([
  "aries","taurus","gemini","cancer","leo","virgo",
  "libra","scorpio","sagittarius","capricorn","aquarius","pisces"
]);

const ALLOWED_TIMES = new Set(["today","week","month","year"]);

const UPSTREAM = "https://v2.xxapi.cn/api/horoscope";

// 允許的 CORS 來源：優先用環境變數，否則使用當前請求的 origin（同源）或 '*'
function corsHeaders(event) {
  const origin =
    process.env.ALLOWED_ORIGIN ||
    event.headers.origin ||
    "*";

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

export async function handler(event) {
  // 處理預檢請求
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders(event) };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: corsHeaders(event),
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const url = new URL(event.rawUrl);
    let type = (url.searchParams.get("type") || "aquarius").toLowerCase();
    let time = (url.searchParams.get("time") || "today").toLowerCase();

    // 白名單檢查
    if (!ALLOWED_SIGNS.has(type)) type = "aquarius";
    if (!ALLOWED_TIMES.has(time)) time = "today";

    // 上游請求：若未來需要金鑰，這裡加 header
    const upstreamUrl = `${UPSTREAM}?type=${encodeURIComponent(type)}&time=${encodeURIComponent(time)}`;
    const res = await fetch(upstreamUrl, {
      method: "GET",
      // headers: { "x-api-key": process.env.UPSTREAM_KEY }  // 之後若要加金鑰
    });

    const text = await res.text();

    // 盡量原樣透傳，但補上安全與快取
    return {
      statusCode: res.status,
      headers: {
        ...corsHeaders(event),
        "Content-Type": "application/json; charset=utf-8",
        // 5 分鐘 public 快取 + 允許瀏覽器使用 stale 一段時間
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600"
      },
      body: text
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: {
        ...corsHeaders(event),
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify({
        error: "Bad Gateway",
        detail: String(err)
      })
    };
  }
}

