exports.handler = async () => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };

  const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.FIREBASE_APP_ID || ""
  };

  const hasFirebase = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
  const onesignalAppId = process.env.ONESIGNAL_APP_ID || "";
  const hasPushSecret = Boolean(process.env.ONESIGNAL_REST_API_KEY);

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      hasFirebase,
      firebaseConfig: hasFirebase ? firebaseConfig : null,
      onesignalAppId,
      hasPushSecret
    })
  };
};
