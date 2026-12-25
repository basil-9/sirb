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

    const payload = {
      app_id: appId,
      target_channel: "push",
      headings: { ar: title, en: title },
      contents: { ar: message, en: message },
      url
    };

    let usedDefaultSegment = false;

    if (targetType === "section" && targetValue && targetValue !== "الكل") {
      payload.filters = [
        { field: "tag", key: "section", relation: "=", value: targetValue }
      ];
    } else if (targetType === "admins") {
      payload.filters = [
        { field: "tag", key: "role", relation: "=", value: "founder" },
        { operator: "OR" },
        { field: "tag", key: "role", relation: "=", value: "head_boys" },
        { operator: "OR" },
        { field: "tag", key: "role", relation: "=", value: "head_girls" },
        { operator: "OR" },
        { field: "tag", key: "role", relation: "=", value: "leader" }
      ];
    } else if (targetType === "unid" && targetValue) {
      payload.filters = [
        { field: "tag", key: "unid", relation: "=", value: targetValue }
      ];
    } else if (targetType === "unids" && targetUnids.length) {
      const filters = [];
      targetUnids.slice(0, 20).forEach((u, idx) => {
        if (idx > 0) filters.push({ operator: "OR" });
        filters.push({ field: "tag", key: "unid", relation: "=", value: u });
      });
      payload.filters = filters;
    } else {
      payload.included_segments = ["Total Subscriptions"];
      usedDefaultSegment = true;
    }

    // OneSignal v2 keys start with "os_v2_" and use "Key ", legacy keys use "Basic "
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

    let { res: osRes, json: data } = await sendToOneSignal(payload);

    // Fallback to legacy segment name if needed
    if (usedDefaultSegment && (!osRes.ok || (!data.id && data.errors))) {
      payload.included_segments = ["Subscribed Users"];
      ({ res: osRes, json: data } = await sendToOneSignal(payload));
    }

    return jsonRes({ ok: osRes.ok, data }, osRes.ok ? 200 : osRes.status);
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
