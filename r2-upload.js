// Netlify Function: Generate a Cloudflare R2 Presigned PUT URL (Zero npm dependencies!)
// Required Netlify Environment Variables:
//   R2_ACCOUNT_ID        -> Your Cloudflare Account ID
//   R2_ACCESS_KEY_ID     -> R2 API Token Access Key ID
//   R2_SECRET_ACCESS_KEY -> R2 API Token Secret Access Key
//   R2_BUCKET_NAME       -> Your R2 bucket name (e.g., sirb-files)
//   R2_PUBLIC_URL        -> Public bucket URL (e.g., https://files.sirb.online or https://pub-xxxx.r2.dev)

const crypto = require("crypto");

function hmac(key, data) {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function encodeRfc3986(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

function createR2PresignedPutUrl({ accountId, accessKeyId, secretAccessKey, bucket, key, contentType, expiresIn = 900 }) {
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const encodedKey = key.split("/").map(encodeRfc3986).join("/");
  const canonicalUri = `/${encodeRfc3986(bucket)}/${encodedKey}`;

  const queryParams = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expiresIn),
    "X-Amz-SignedHeaders": "host"
  };

  const canonicalQuery = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryParams[k])}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    "host",
    "UNSIGNED-PAYLOAD"
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join("\n");

  const kDate = hmac("AWS4" + secretAccessKey, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  const publicUrlBase = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrlBase) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({ error: "R2 not configured", configured: false })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const sizeBytes = Number(body.sizeBytes || 0);
    if (sizeBytes > 250 * 1024 * 1024) {
      return { statusCode: 413, headers, body: JSON.stringify({ error: "File exceeds 250MB limit" }) };
    }

    const folder = String(body.folder || "course_files").replace(/[^a-zA-Z0-9_-]/g, "");
    const rawName = String(body.fileName || "file").replace(/[^\w.\-\u0600-\u06FF]/g, "_");
    const key = `${folder}/${Date.now()}_${rawName}`;
    const contentType = String(body.contentType || "application/octet-stream");

    const uploadUrl = createR2PresignedPutUrl({
      accountId,
      accessKeyId,
      secretAccessKey,
      bucket,
      key,
      contentType,
      expiresIn: 900
    });

    const encodedPublicKey = key.split("/").map(encodeRfc3986).join("/");
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        uploadUrl,
        publicUrl: `${publicUrlBase}/${encodedPublicKey}`,
        key
      })
    };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message || "Signing failed" }) };
  }
};
