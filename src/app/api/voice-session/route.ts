import { NextResponse, type NextRequest } from "next/server";
import {
  explainError,
  getDiagnostics,
  getConversationToken,
  getDemoAgentId,
  getSignedUrl,
  getVoicePreviewUrl,
  isExpressive,
  isVoiceDemoConfigured,
  resolveCallVoiceId,
  resolveVoiceId,
  voiceTuning,
} from "@/lib/elevenlabs";

export const dynamic = "force-dynamic";

/** Soft per-instance rate limit so the demo can't be used to burn voice credits. */
const HOUR = 60 * 60 * 1000;
const LIMIT = Number(process.env.VOICE_DEMO_CALLS_PER_HOUR || 12);
const hits = new Map<string, number[]>();

function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * GET → { configured }.
 * GET ?check=1 → a real connection test with a plain-language result (open it in the browser to debug setup).
 * GET ?preview=<voice key>&lang=<code> → { previewUrl } for the voice sample button (Hindi uses the native Hindi voice).
 */
export async function GET(req: NextRequest) {
  const configured = isVoiceDemoConfigured();
  if (req.nextUrl.searchParams.get("debug") && process.env.VERCEL_ENV !== "production" && configured) {
    try {
      return NextResponse.json(await getDiagnostics());
    } catch (e) {
      return NextResponse.json({ problem: explainError(e) });
    }
  }
  if (req.nextUrl.searchParams.get("check")) {
    if (!configured) {
      return NextResponse.json({ ok: false, problem: "ELEVENLABS_API_KEY is not set for this deployment. Add it in Vercel (Production and Preview), then redeploy." });
    }
    try {
      const [en, multi] = await Promise.all([getDemoAgentId("en"), getDemoAgentId("multi")]);
      await getConversationToken(en);
      return NextResponse.json({ ok: true, message: "Live voice demo is ready.", agents: { english: en, multilingual: multi } });
    } catch (e) {
      console.error("[voice-session] check", e);
      return NextResponse.json({ ok: false, problem: explainError(e) });
    }
  }
  const key = req.nextUrl.searchParams.get("preview");
  if (!key) return NextResponse.json({ configured });
  if (!configured) return NextResponse.json({ previewUrl: null });
  if (!resolveVoiceId(key)) return NextResponse.json({ error: "Unknown voice" }, { status: 400 });
  try {
    const voiceId = (await resolveCallVoiceId(key, req.nextUrl.searchParams.get("lang") ?? "en"))!;
    const previewUrl = await getVoicePreviewUrl(voiceId);
    return NextResponse.json({ previewUrl }, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch (e) {
    console.error("[voice-session] preview", e);
    return NextResponse.json({ previewUrl: null });
  }
}

/** POST { voice, transport } → a short-lived token to start a live call with the demo agent. */
export async function POST(req: NextRequest) {
  if (!isVoiceDemoConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  if (!sameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  let body: { voice?: string; transport?: string; language?: string } = {};
  try {
    body = await req.json();
  } catch {}
  const voiceKey = String(body.voice ?? "");
  const language = String(body.language ?? "en");
  if (!resolveVoiceId(voiceKey)) return NextResponse.json({ error: "Unknown voice" }, { status: 400 });

  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  try {
    const kind = language !== "en" ? "multi" : "en";
    const [agentId, voiceId] = await Promise.all([getDemoAgentId(kind), resolveCallVoiceId(voiceKey, language)]);
    // Voice speed and expressiveness for this voice, plus whether the model understands tags like [laughs].
    const call = { voiceId, tts: voiceTuning(voiceKey, language), expressive: isExpressive(kind) };
    if (body.transport === "websocket") {
      return NextResponse.json({ signedUrl: await getSignedUrl(agentId), ...call });
    }
    return NextResponse.json({ conversationToken: await getConversationToken(agentId), ...call });
  } catch (e) {
    console.error("[voice-session]", e);
    return NextResponse.json({ error: "provider_error", detail: explainError(e) }, { status: 502 });
  }
}
