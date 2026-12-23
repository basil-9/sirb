// Cloudflare Worker Entry Point for Sirb Nursing 45
// Routes /api/* to the existing functions/api/* handlers and serves static files via ASSETS binding.

import { onRequestGet as getConfig } from "./functions/api/get-config.js";
import {
  onRequestPost as sendPush,
  onRequestOptions as sendPushOptions
} from "./functions/api/send-push.js";
import {
  onRequestPost as r2Upload,
  onRequestOptions as r2UploadOptions
} from "./functions/api/r2-upload.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const method = request.method.toUpperCase();

    if (path === "/api/get-config") {
      if (method === "GET") {
        return getConfig({ request, env, ctx });
      }
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (path === "/api/send-push") {
      if (method === "OPTIONS") return sendPushOptions();
      if (method === "POST") return sendPush({ request, env, ctx });
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (path === "/api/r2-upload") {
      if (method === "OPTIONS") return r2UploadOptions();
      if (method === "POST") return r2Upload({ request, env, ctx });
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // Serve static files (index.html, icons, manifest.json, OneSignalSDKWorker.js, etc.)
    return env.ASSETS.fetch(request);
  }
};
