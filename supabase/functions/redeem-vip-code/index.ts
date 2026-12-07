import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = (Deno.env.get("CASHRUSH_ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

function corsHeaders(origin: string) {
  if (!allowedOrigins.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin") ?? "";
  const cors = corsHeaders(origin);
  if (!cors) return json({ error: "Origin not allowed" }, 403, { "Vary": "Origin" });

  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);

  const authorization = request.headers.get("Authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return json({ error: "Sign in is required" }, 401, cors);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ error: "Server configuration is incomplete" }, 500, cors);
  }

  // Validate the caller's access token before using the privileged client.
  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userData.user) return json({ error: "Session is invalid or expired" }, 401, cors);

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Atomic server-side throttle: five attempts per account per 15-minute window.
  const { data: allowed, error: throttleError } = await adminClient.rpc("crn_check_vip_attempt", {
    p_user_id: userData.user.id,
  });
  if (throttleError) return json({ error: "Redemption service is temporarily unavailable" }, 503, cors);
  if (allowed !== true) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429, cors);

  let body: { code?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request body" }, 400, cors);
  }

  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(code)) {
    return json({ error: "Code not accepted" }, 400, cors);
  }

  // Hash in the trusted server runtime. Never store or log the plaintext code.
  const normalized = code.toLowerCase();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  const codeHash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  const { data, error } = await adminClient.rpc("crn_redeem_vip_code", {
    p_user_id: userData.user.id,
    p_code_hash: codeHash,
  });

  if (error) return json({ error: "Code not accepted, expired, or already used" }, 400, cors);

  const entitlement = Array.isArray(data) ? data[0] : data;
  return json({ ok: true, expiresAt: entitlement?.expires_at ?? null }, 200, cors);
});
