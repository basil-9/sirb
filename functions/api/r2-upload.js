// Cloudflare Pages Function: POST /api/r2-upload
// Generates a direct presigned PUT URL for Cloudflare R2 (up to 250MB, zero npm dependencies)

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
    const accountId = String(env.R2_ACCOUNT_ID || "").trim();
    const accessKeyId = String(env.R2_ACCESS_KEY_ID || "").trim();
    const secretAccessKey = String(env.R2_SECRET_ACCESS_KEY || "").trim();
    const bucket = String(env.R2_BUCKET_NAME || "").trim();
    const publicBase = String(env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

    if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBase) {
      return jsonRes({ ok: false, error: "R2 environment variables are not configured" }, 503);
    }

    const body = await request.json().catch(() => ({}));
    const rawName = String(body.fileName || "file.bin");
    const folder = String(body.folder || "course_files").replace(/[^a-zA-Z0-9_-]/g, "") || "course_files";
    const sizeBytes = Number(body.sizeBytes || 0);

    if (sizeBytes > 250 * 1024 * 1024) {
      return jsonRes({ ok: false, error: "File exceeds 250MB limit" }, 413);
    }

    // Safe ASCII + filename preservation
    const extMatch = rawName.match(/(\.[a-zA-Z0-9]{1,10})$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : "";
    const base = rawName.slice(0, ext ? -ext.length : undefined).replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_").slice(0, 60) || "file";
    const stamp = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    const key = `sirb45/${folder}/${stamp}_${base}${ext}`;

    const host = `${accountId}.r2.cloudflarestorage.com`;
    const region = "auto";
    const service = "s3";
    const expires = 900; // 15 minutes

    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

    const encodedPath = "/" + [bucket, ...key.split("/")].map(encodeRfc3986).join("/");

    const queryPairs = [
      ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
      ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
      ["X-Amz-Date", amzDate],
      ["X-Amz-Expires", String(expires)],
      ["X-Amz-SignedHeaders", "host"]
    ];
    queryPairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const canonicalQuery = queryPairs.map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`).join("&");

    const canonicalHeaders = `host:${host}\n`;
    const canonicalRequest = [
      "PUT",
      encodedPath,
      canonicalQuery,
      canonicalHeaders,
      "host",
      "UNSIGNED-PAYLOAD"
    ].join("\n");

    const canonicalHash = await sha256Hex(canonicalRequest);
    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      credentialScope,
      canonicalHash
    ].join("\n");

    const kDate = await hmacSha256(new TextEncoder().encode("AWS4" + secretAccessKey), dateStamp);
    const kRegion = await hmacSha256(kDate, region);
    const kService = await hmacSha256(kRegion, service);
    const kSigning = await hmacSha256(kService, "aws4_request");
    const signature = toHex(await hmacSha256(kSigning, stringToSign));

    const uploadUrl = `https://${host}${encodedPath}?${canonicalQuery}&X-Amz-Signature=${signature}`;
    const publicUrl = `${publicBase}/${key.split("/").map(encodeRfc3986).join("/")}`;

    return jsonRes({ ok: true, uploadUrl, publicUrl, key }, 200);
  } catch (err) {
    return jsonRes({ ok: false, error: err && err.message ? err.message : "Presign failed" }, 500);
  }
}

function encodeRfc3986(str) {
  return encodeURIComponent(String(str)).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return toHex(buf);
}

async function hmacSha256(keyBytes, dataStr) {
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(dataStr));
}

function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS }
  });
}
