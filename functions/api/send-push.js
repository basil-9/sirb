// Cloudflare Pages Function: POST /api/send-push
// Sends real Web Push notifications via OneSignal REST API (zero npm dependencies)

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const appId = String(env.ONESIGNAL_APP_ID || body.appIdOverride || "").trim();
    const restKey = String(env.ONESIGNAL_REST_API_KEY || "").trim();

    if (!appId || !restKey) {
      return jsonRes({ ok: false, error: "ONESIGNAL_APP_ID or ONESIGNAL_REST_API_KEY is not configured" }, 500);
    }

    const title = String(body.title || "منصة سرب — دفعة التمريض 45").slice(0, 140);
    const message = String(body.message || "").slice(0, 400);
    if (!message) {
      return jsonRes({ ok: false, error: "Message is required" }, 400);
    }

    const targetType = String(body.targetType || "all");
    const targetValue = String(body.targetValue || "").trim();
    const targetUnids = Array.isArray(body.targetUnids) ? body.targetUnids.map((x) => String(x).trim()).filter(Boolean) : [];
    const url = String(body.url || "https://sirb.online");

    const basePayload = {
      app_id: appId,
      target_channel: "push",
      headings: { ar: title, en: title },
      contents: { ar: message, en: message },
      url
    };

    const authHeader = restKey.startsWith("os_v2_") ? `Key ${restKey}` : `Basic ${restKey}`;

    const sendToOneSignal = async (bodyObj) => {
      const res = await fetch("https://api.onesignal.com/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Authorization": authHeader
        },
        body: JSON.stringify(bodyObj)
      });
      const json = await res.json().catch(() => ({}));
      return { res, json };
    };

    if (targetType === "section" && targetValue && targetValue !== "الكل") {
      const { res, json } = await sendToOneSignal({
        ...basePayload,
        filters: [{ field: "tag", key: "section", relation: "=", value: targetValue }]
      });
      return jsonRes({ ok: res.ok, data: json }, res.ok ? 200 : res.status);
    }

    if (targetType === "admins") {
      const { res, json } = await sendToOneSignal({
        ...basePayload,
        filters: [
          { field: "tag", key: "role", relation: "=", value: "founder" },
          { operator: "OR" },
          { field: "tag", key: "role", relation: "=", value: "head_boys" },
          { operator: "OR" },
          { field: "tag", key: "role", relation: "=", value: "head_girls" },
          { operator: "OR" },
          { field: "tag", key: "role", relation: "=", value: "leader" }
        ]
      });
      return jsonRes({ ok: res.ok, data: json }, res.ok ? 200 : res.status);
    }

    if (targetType === "unid" && targetValue) {
      const { res, json } = await sendToOneSignal({
        ...basePayload,
        filters: [{ field: "tag", key: "unid", relation: "=", value: targetValue }]
      });
      return jsonRes({ ok: res.ok, data: json }, res.ok ? 200 : res.status);
    }

    if (targetType === "unids" && targetUnids.length) {
      const filters = [];
      targetUnids.slice(0, 20).forEach((u, idx) => {
        if (idx > 0) filters.push({ operator: "OR" });
        filters.push({ field: "tag", key: "unid", relation: "=", value: u });
      });
      const { res, json } = await sendToOneSignal({ ...basePayload, filters });
      return jsonRes({ ok: res.ok, data: json }, res.ok ? 200 : res.status);
    }

    // Broadcast to all subscribed users without depending on a single segment name
    const broadcastAttempts = [
      { included_segments: ["Total Subscriptions"] },
      { included_segments: ["Active Subscriptions"] },
      { included_segments: ["Subscribed Users"] },
      {
        filters: [
          { field: "session_count", relation: ">", value: "0" },
          { operator: "OR" },
          { field: "session_count", relation: "=", value: "0" }
        ]
      }
    ];

    let lastRes = null;
    let lastJson = {};

    for (const attempt of broadcastAttempts) {
      const { res, json } = await sendToOneSignal({ ...basePayload, ...attempt });
      lastRes = res;
      lastJson = json;
      if (res.ok && json && json.id) {
        return jsonRes({ ok: true, data: json }, 200);
      }
    }

    return jsonRes(
      { ok: Boolean(lastRes && lastRes.ok), data: lastJson },
      lastRes && lastRes.ok ? 200 : (lastRes ? lastRes.status : 500)
    );
  } catch (err) {
    return jsonRes({ ok: false, error: err && err.message ? err.message : "Push failed" }, 500);
  }
}

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS }
  });
}
