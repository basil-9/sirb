// Cloudflare Pages Function: GET /api/get-config
// Returns public Firebase & OneSignal client config (edge-cached for zero load)

export async function onRequestGet({ env }) {
  let firebaseConfig = null;

  if (env.FIREBASE_CONFIG) {
    try {
      firebaseConfig = JSON.parse(env.FIREBASE_CONFIG);
    } catch {}
  }

  if (!firebaseConfig && env.FIREBASE_API_KEY) {
    firebaseConfig = {
      apiKey: env.FIREBASE_API_KEY || "",
      authDomain: env.FIREBASE_AUTH_DOMAIN || "",
      projectId: env.FIREBASE_PROJECT_ID || "",
      storageBucket: env.FIREBASE_STORAGE_BUCKET || "",
      messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || "",
      appId: env.FIREBASE_APP_ID || ""
    };
  }

  const hasFirebase = Boolean(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId);
  const onesignalAppId = String(env.ONESIGNAL_APP_ID || "").trim();
  const hasPushSecret = Boolean(String(env.ONESIGNAL_REST_API_KEY || "").trim());
  const hasR2 = Boolean(env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME);

  return new Response(
    JSON.stringify({
      provider: "cloudflare-pages",
      hasFirebase,
      firebaseConfig: hasFirebase ? firebaseConfig : null,
      onesignalAppId,
      hasPushSecret,
      hasR2
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600"
      }
    }
  );
}
