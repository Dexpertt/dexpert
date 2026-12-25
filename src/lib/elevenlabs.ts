import "server-only";
import { GREETING_VAR, PROMPT_VAR } from "@/content/voice-agents";

/**
 * Server-side helpers for the live ElevenLabs voice agent demo.
 *
 * Only ELEVENLABS_API_KEY is required. On first use the server finds (or creates)
 * the demo agents (English + multilingual) in the ElevenLabs account, enables per-call overrides, and then issues
 * short-lived conversation tokens. Each call passes its own prompt, greeting, language and voice.
 */

const API = (process.env.ELEVENLABS_API_BASE || "https://api.elevenlabs.io").replace(/\/$/, "");

/**
 * The demo keeps two agents: one for English calls and one for every other language. Both use
 * Eleven v4 Turbo with expressive mode, the most natural real-time model, and fall back to the
 * older Flash models if the account or API refuses it.
 */
export type AgentKind = "en" | "multi";
type AgentDef = { name: string; language: string; model: string; fallbackModel: string; envId: string; filler: string; ignoreTerms: string[] };
const AGENTS: Record<AgentKind, AgentDef> = {
  en: {
    name: "D Expert Website Demo Agent (English)",
    language: "en",
    model: process.env.ELEVENLABS_TTS_MODEL_EN || "eleven_v4_turbo",
    fallbackModel: "eleven_flash_v2",
    envId: "ELEVENLABS_AGENT_ID",
    filler: "Hmm...",
    ignoreTerms: ["okay", "ok", "yeah", "yes", "uh huh", "mm hmm", "right", "sure", "got it", "alright"],
  },
  multi: {
    name: "D Expert Website Demo Agent (Multilingual)",
    language: "hi",
    model: process.env.ELEVENLABS_TTS_MODEL || "eleven_v4_turbo",
    fallbackModel: "eleven_flash_v2_5",
    envId: "ELEVENLABS_AGENT_ID_MULTILINGUAL",
    filler: "हम्म...",
    ignoreTerms: ["हाँ", "हां", "हम्म", "अच्छा", "जी", "हाँ जी", "ठीक है", "okay", "ok", "haan", "achha", "ji", "theek hai", "hmm"],
  },
};

/** Default ElevenLabs voices (available in every account). Override any of them with ELEVENLABS_VOICE_<KEY>. */
const DEFAULT_VOICES: Record<string, string> = {
  sarah: "EXAVITQu4vr4xnSDxMaL",
  jessica: "cgSgspJ2msm6clMCkdW9",
  alice: "Xb7hH8MSUJpSbSDYk0k2",
  chris: "iP95p4xoKVk53GoZ742B",
  eric: "cjVigY5qzO86Huf0OWal",
  george: "JBFqnCBsd6RMkjVDRZzb",
};

const VOICE_GENDER: Record<string, "female" | "male"> = { sarah: "female", jessica: "female", alice: "female", chris: "male", eric: "male", george: "male" };

export type TtsTuning = { speed: number; stability: number; similarityBoost: number };

/**
 * Per-voice delivery. Out of the box some voices talk fast (Jessica) and some slow (George, Eric),
 * which is what makes them sound read-out. Speed evens them out to a normal phone pace; a lower
 * stability lets the intonation move like a real person's instead of staying flat.
 * Speed must be 0.7 to 1.2.
 */
const TUNING: Record<string, TtsTuning> = {
  sarah: { speed: 1.0, stability: 0.4, similarityBoost: 0.75 },
  jessica: { speed: 0.9, stability: 0.45, similarityBoost: 0.75 },
  alice: { speed: 1.0, stability: 0.4, similarityBoost: 0.75 },
  chris: { speed: 1.0, stability: 0.4, similarityBoost: 0.75 },
  eric: { speed: 1.06, stability: 0.38, similarityBoost: 0.75 },
  george: { speed: 1.08, stability: 0.38, similarityBoost: 0.75 },
};
/** Native Hindi voices from the voice library: a natural Delhi phone pace. */
const HINDI_TUNING: TtsTuning = { speed: 1.03, stability: 0.4, similarityBoost: 0.75 };

export function voiceTuning(key: string, language: string): TtsTuning {
  return language === "hi" ? HINDI_TUNING : (TUNING[key] ?? TUNING.sarah);
}

export function isVoiceDemoConfigured() {
  return Boolean(process.env.ELEVENLABS_API_KEY?.trim());
}

export function resolveVoiceId(key: string): string | null {
  if (!(key in DEFAULT_VOICES)) return null;
  return process.env[`ELEVENLABS_VOICE_${key.toUpperCase()}`] || DEFAULT_VOICES[key];
}

type LibraryVoice = {
  public_owner_id: string;
  voice_id: string;
  name: string;
  accent?: string;
  language?: string | null;
  free_users_allowed?: boolean;
  live_moderation_enabled?: boolean;
  is_added_by_user?: boolean | null;
  verified_languages?: { language: string }[] | null;
};

const HINDI_SLOTS: Record<"female" | "male", string[]> = { female: ["sarah", "jessica", "alice"], male: ["chris", "eric", "george"] };
const hindiPools: Partial<Record<"female" | "male", Promise<LibraryVoice[]>>> = {};
const hindiVoiceCache = new Map<string, Promise<string>>();

/** The most-used native Hindi voices of one gender in the ElevenLabs voice library. */
function hindiPool(gender: "female" | "male") {
  if (!hindiPools[gender]) {
    hindiPools[gender] = (async () => {
      const base = `/v1/shared-voices?language=hi&gender=${gender}&page_size=40&sort=usage_character_count_1y&include_custom_rates=false&include_live_moderated=false`;
      let { voices } = await el<{ voices: LibraryVoice[] }>(`${base}&use_cases=conversational`);
      if (voices.length < 3) voices = (await el<{ voices: LibraryVoice[] }>(base)).voices;
      const native = voices.filter((v) => v.language === "hi" || v.verified_languages?.some((l) => l.language === "hi"));
      const picked = (native.length >= 3 ? native : voices).filter((v) => !v.live_moderation_enabled);
      if (!picked.length) throw new Error(`No ${gender} Hindi voices found in the voice library`);
      return picked;
    })().catch((e) => {
      delete hindiPools[gender];
      throw e;
    });
  }
  return hindiPools[gender]!;
}

/**
 * Hindi calls use a native Hindi speaker instead of the American or British voice, because an
 * English voice speaking Hindi is what gives the AI away. Each demo voice maps to a different library
 * voice of the same gender, added to the account on first use. Set ELEVENLABS_VOICE_<KEY>_HI to pick
 * one yourself. Falls back to the default voice if the library can't be used.
 */
export async function resolveCallVoiceId(key: string, language: string): Promise<string | null> {
  const fallback = resolveVoiceId(key);
  if (!fallback || language !== "hi") return fallback;
  const fromEnv = process.env[`ELEVENLABS_VOICE_${key.toUpperCase()}_HI`];
  if (fromEnv) return fromEnv;
  if (!hindiVoiceCache.has(key)) {
    const p = (async () => {
      const gender = VOICE_GENDER[key];
      const pool = await hindiPool(gender);
      const v = pool[HINDI_SLOTS[gender].indexOf(key) % pool.length];
      if (v.is_added_by_user) return v.voice_id;
      try {
        const r = await el<{ voice_id: string }>(`/v1/voices/add/${encodeURIComponent(v.public_owner_id)}/${encodeURIComponent(v.voice_id)}`, {
          method: "POST",
          body: JSON.stringify({ new_name: `D Expert Hindi ${key} (${v.name})`.slice(0, 80) }),
        });
        return r.voice_id || v.voice_id;
      } catch (e) {
        // Usually "already added": the library voice id works as is.
        console.warn("[voice-session] add Hindi voice", e instanceof ElevenLabsError ? e.detail : e);
        return v.voice_id;
      }
    })();
    hindiVoiceCache.set(key, p);
    p.catch(() => hindiVoiceCache.delete(key));
  }
  try {
    return await hindiVoiceCache.get(key)!;
  } catch (e) {
    console.warn("[voice-session] Hindi voice unavailable, using default", e instanceof ElevenLabsError ? e.detail : e);
    return fallback;
  }
}

export class ElevenLabsError extends Error {
  constructor(
    message: string,
    public status: number,
    public detail: string,
  ) {
    super(message);
  }
}

async function el<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY?.trim() ?? "", "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ElevenLabsError(`ElevenLabs ${init?.method ?? "GET"} ${path.split("?")[0]} failed (${res.status})`, res.status, body.slice(0, 600));
  }
  return (await res.json()) as T;
}

const overrides = {
  conversation_config_override: {
    agent: { first_message: true, language: true, prompt: { prompt: true } },
    tts: { voice_id: true, speed: true, stability: true, similarity_boost: true },
  },
};

const agentPromises: Partial<Record<AgentKind, Promise<string>>> = {};
/** Which settings level each agent accepted (see agentConfig). */
const agentLevel: Partial<Record<AgentKind, number>> = {};

/**
 * Agent settings, most natural first. If ElevenLabs refuses a level (422), the next one down is tried:
 * 2 = Eleven v4 Turbo with expressive mode and human turn-taking (fillers while thinking, the agent
 * keeps talking through a caller's "haan", "okay"); 1 = the same without the turn-taking extras;
 * 0 = the previous Flash setup.
 * The per-call prompt and greeting are sent as dynamic variables, which every agent accepts without
 * extra settings. Language, voice and voice tuning use overrides.
 */
const agentConfig = (cfg: AgentDef, level: number) => ({
  agent: {
    first_message: `{{${GREETING_VAR}}}`,
    language: cfg.language,
    prompt: { prompt: `{{${PROMPT_VAR}}}` },
    dynamic_variables: {
      dynamic_variable_placeholders: {
        [GREETING_VAR]: "Hi, thanks for calling. How can I help you today?",
        [PROMPT_VAR]: "You are a friendly, professional receptionist on a phone call. Keep replies short and natural.",
      },
    },
  },
  tts:
    level >= 1
      ? { voice_id: DEFAULT_VOICES.sarah, model_id: cfg.model, expressive_mode: true, stability: 0.4, similarity_boost: 0.75, speed: 1 }
      : { voice_id: DEFAULT_VOICES.sarah, model_id: cfg.fallbackModel },
  ...(level >= 2
    ? {
        turn: {
          turn_eagerness: "normal",
          turn_timeout: 8,
          interruption_ignore_terms: cfg.ignoreTerms,
          soft_timeout_config: { timeout_seconds: 2.5, message: cfg.filler, use_llm_generated_message: true, pause_after_filler: true },
        },
      }
    : {}),
});

/** True when the agent runs a model that understands expressive tags like [laughs]. */
export function isExpressive(kind: AgentKind) {
  return (agentLevel[kind] ?? 0) >= 1 && /^eleven_v(3|4)/.test(AGENTS[kind].model);
}

async function findOrCreateAgent(kind: AgentKind): Promise<string> {
  const cfg = AGENTS[kind];
  let agentId = process.env[cfg.envId];
  if (!agentId) {
    const list = await el<{ agents: { agent_id: string; name: string }[] }>(
      `/v1/convai/agents?search=${encodeURIComponent(cfg.name)}&page_size=30`,
    );
    agentId = list.agents.find((a) => a.name === cfg.name)?.agent_id;
  }
  if (!agentId) {
    const create = (conversation_config: object) =>
      el<{ agent_id: string }>("/v1/convai/agents/create", {
        method: "POST",
        body: JSON.stringify({ name: cfg.name, conversation_config, platform_settings: { overrides } }),
      });
    try {
      agentId = (await create({ ...agentConfig(cfg, 0), conversation: { max_duration_seconds: 330 } })).agent_id;
    } catch (e) {
      // Retry with the bare minimum if the API rejected an optional field.
      if (!(e instanceof ElevenLabsError) || e.status !== 422) throw e;
      console.warn("[voice-session] create retry", e.detail);
      agentId = (await create(agentConfig(cfg, 0))).agent_id;
    }
  }
  // Agents are versioned: write the settings to the main branch, which is what live calls use.
  // This also repairs an agent edited by hand. Try the most natural settings first.
  const info = await el<{ main_branch_id?: string | null }>(`/v1/convai/agents/${agentId}`);
  const branch = info.main_branch_id ? `?branch_id=${encodeURIComponent(info.main_branch_id)}` : "";
  let lastError: unknown;
  for (const level of [2, 1, 0]) {
    const body = { conversation_config: agentConfig(cfg, level), platform_settings: { overrides } };
    try {
      await el(`/v1/convai/agents/${agentId}${branch}`, { method: "PATCH", body: JSON.stringify(body) });
      agentLevel[kind] = level;
      lastError = null;
      break;
    } catch (e) {
      if (!(e instanceof ElevenLabsError) || e.status !== 422) throw e;
      console.warn(`[voice-session] settings level ${level} refused`, e.detail);
      lastError = e;
    }
  }
  if (lastError) throw lastError;
  return agentId;
}

export function getDemoAgentId(kind: AgentKind) {
  if (!agentPromises[kind]) {
    agentPromises[kind] = findOrCreateAgent(kind).catch((e) => {
      delete agentPromises[kind];
      throw e;
    });
  }
  return agentPromises[kind]!;
}

/** Plain-language reason for a failure, shown on the page so the site owner can fix setup issues. */
export function explainError(e: unknown): string {
  if (e instanceof ElevenLabsError) {
    if (e.status === 401) {
      return /permission|missing_permissions/i.test(e.detail)
        ? `The ElevenLabs API key is missing a permission. Edit the key in ElevenLabs and allow ElevenLabs Agents (write) and Voices (read). Details: ${e.detail}`
        : "The ElevenLabs API key was rejected. Check that ELEVENLABS_API_KEY in Vercel is copied exactly, with no spaces.";
    }
    if (e.status === 402 || /quota|credit|limit/i.test(e.detail)) return `Your ElevenLabs plan has run out of credits or agent minutes. Details: ${e.detail}`;
    return `${e.message}: ${e.detail}`;
  }
  return e instanceof Error ? e.message : String(e);
}

export async function getConversationToken(agentId: string) {
  const r = await el<{ token: string }>(`/v1/convai/conversation/token?agent_id=${encodeURIComponent(agentId)}`);
  return r.token;
}

export async function getSignedUrl(agentId: string) {
  const r = await el<{ signed_url: string }>(`/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`);
  return r.signed_url;
}

const previewCache = new Map<string, string | null>();

export async function getVoicePreviewUrl(voiceId: string) {
  if (previewCache.has(voiceId)) return previewCache.get(voiceId) ?? null;
  const r = await el<{ preview_url?: string | null }>(`/v1/voices/${encodeURIComponent(voiceId)}`);
  const url = r.preview_url ?? null;
  previewCache.set(voiceId, url);
  return url;
}

type ConvSummary = { conversation_id: string; status?: string; call_duration_secs?: number; message_count?: number; start_time_unix_secs?: number; call_successful?: string };

/** Non-production diagnostics: the agents' override settings and the last few demo calls with how they ended. */
export async function getDiagnostics() {
  const out: Record<string, unknown> = {};
  for (const kind of ["en", "multi"] as AgentKind[]) {
    const id = await getDemoAgentId(kind);
    const agent = await el<{
      version_id?: string;
      branch_id?: string;
      main_branch_id?: string;
      platform_settings?: { overrides?: unknown };
      conversation_config?: { tts?: { model_id?: string }; agent?: { language?: string; first_message?: string } };
    }>(
      `/v1/convai/agents/${id}`,
    );
    const list = await el<{ conversations: ConvSummary[] }>(`/v1/convai/conversations?agent_id=${id}&page_size=3`);
    const calls = [];
    for (const c of list.conversations.slice(0, 3)) {
      const d = await el<{ status?: string; metadata?: Record<string, unknown>; transcript?: { role: string; message?: string | null }[] }>(
        `/v1/convai/conversations/${c.conversation_id}`,
      );
      const m = d.metadata ?? {};
      calls.push({
        id: c.conversation_id,
        status: d.status,
        started: c.start_time_unix_secs ? new Date(c.start_time_unix_secs * 1000).toISOString() : null,
        duration: c.call_duration_secs,
        termination_reason: m.termination_reason,
        error: m.error,
        transcript: (d.transcript ?? []).slice(0, 8).map((t) => `${t.role}: ${(t.message ?? "").slice(0, 140)}`),
      });
    }
    out[kind] = {
      agentId: id,
      version: agent.version_id,
      branch: agent.branch_id,
      mainBranch: agent.main_branch_id,
      firstMessage: agent.conversation_config?.agent?.first_message,
      model: agent.conversation_config?.tts?.model_id,
      settingsLevel: agentLevel[kind],
      expressive: isExpressive(kind),
      language: agent.conversation_config?.agent?.language,
      overrides: agent.platform_settings?.overrides,
      calls,
    };
  }
  const hindi: Record<string, string | null> = {};
  for (const key of Object.keys(DEFAULT_VOICES)) hindi[key] = await resolveCallVoiceId(key, "hi").catch(() => null);
  out.hindiVoices = hindi;
  return out;
}
