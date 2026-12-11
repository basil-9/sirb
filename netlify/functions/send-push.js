exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { title, message, targetType, targetValue, targetUnids, url, appIdOverride } = body;
    const appId = process.env.ONESIGNAL_APP_ID || appIdOverride;
    const apiKey = process.env.ONESIGNAL_REST_API_KEY;

    if (!appId || !apiKey) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: "Missing ONESIGNAL_APP_ID or ONESIGNAL_REST_API_KEY in Netlify Environment Variables"
        })
      };
    }

    const siteUrl = url || process.env.URL || "https://sirb-nursing45.netlify.app";
    const payload = {
      app_id: appId,
      headings: { ar: title || "تنبيه جديد — سرب 45", en: title || "Sirb 45 Notification" },
      contents: { ar: message || "", en: message || "" },
      url: siteUrl,
      chrome_web_icon: `${siteUrl}/icons/Sirb-icon.png`
    };

    if (targetType === "section" && targetValue && targetValue !== "الكل") {
      payload.filters = [
        { field: "tag", key: "section", relation: "=", value: String(targetValue) }
      ];
    } else if (targetType === "unid" && targetValue) {
      payload.filters = [
        { field: "tag", key: "unid", relation: "=", value: String(targetValue) }
      ];
    } else if (targetType === "unids" && Array.isArray(targetUnids) && targetUnids.length > 0) {
      const filters = [];
      targetUnids.forEach((u, idx) => {
        if (idx > 0) filters.push({ operator: "OR" });
        filters.push({ field: "tag", key: "unid", relation: "=", value: String(u).trim() });
      });
      payload.filters = filters;
    } else if (targetType === "admins") {
      payload.filters = [
        { field: "tag", key: "role", relation: "=", value: "founder" },
        { operator: "OR" },
        { field: "tag", key: "role", relation: "=", value: "leader" }
      ];
    } else {
      payload.included_segments = ["Total Subscriptions"];
    }

    const response = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Key ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return { statusCode: response.status, headers, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
