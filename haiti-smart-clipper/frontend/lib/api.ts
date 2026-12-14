"use client";

export type JobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export interface Job {
  id: number;
  type: "ingest_url" | "process" | "transcribe" | "analyze" | "export" | string;
  video_id: number | null;
  status: JobStatus;
  progress: number;
  stage: string;
  params: Record<string, unknown>;
  result: Record<string, unknown>;
  error: string | null;
  attempts: number;
  max_attempts: number;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface Video {
  id: number;
  title: string;
  source_type: "upload" | "url";
  source_url: string | null;
  original_filename: string | null;
  duration: number | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  video_codec: string | null;
  audio_codec: string | null;
  has_audio: boolean;
  size_bytes: number | null;
  uploader: string | null;
  publication_date: string | null;
  source_attribution: string | null;
  permission_status: PermissionStatus;
  permission_notes: string | null;
  remote_thumbnail_url: string | null;
  status: string;
  error: string | null;
  created_at: string;
  updated_at: string;
  has_thumbnail: boolean;
  has_preview_proxy: boolean;
  clip_count: number;
  active_job: Job | null;
}

export type PermissionStatus = "unknown" | "own_content" | "permission_granted" | "fair_use_review" | "not_permitted";

export interface SkipSegment {
  start: number;
  end: number;
  kind: string;
  reason: string;
  needed_for_context: boolean;
  source: "ai" | "local";
}

export interface AnalysisInfo {
  id: number;
  mode: AnalysisMode;
  topic: string | null;
  provider: string;
  model: string | null;
  global_summary: string | null;
  skip_segments: SkipSegment[];
  stats: Record<string, unknown>;
  created_at: string;
}

export interface VideoDetail extends Video {
  waveform: number[] | null;
  media_info: Record<string, unknown>;
  jobs: Job[];
  latest_analysis: AnalysisInfo | null;
  has_transcript: boolean;
}

export interface Sentence {
  id: number;
  start: number;
  end: number;
  text: string;
  confidence: number | null;
  low_confidence: boolean;
  low_words: string[];
  language: string | null;
  speaker: string | null;
  edited: boolean;
  original_text?: string;
}

export interface Transcript {
  video_id: number;
  model: string;
  language: string | null;
  language_probability: number | null;
  language_detail: Record<string, unknown>;
  edited: boolean;
  sentences: Sentence[];
  low_confidence_count: number;
}

export interface Clip {
  id: number;
  video_id: number;
  analysis_id: number | null;
  origin: "ai" | "heuristic" | "manual" | "split" | "merge";
  status: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  transcript_text: string;
  summary_ht: string;
  importance: number;
  reason: string;
  category: string;
  speakers: string[];
  youtube_title_ht: string;
  intro_ht: string;
  verification_status: string;
  verification_notes: string;
  source_attribution: string;
  context_warning: string;
  selected: boolean;
  sort_order: number;
}

export interface ExportFile {
  name: string;
  relpath: string;
  kind: string;
  size: number;
  clip_id: number | null;
}

export interface ExportRecord {
  id: number;
  video_id: number;
  job_id: number | null;
  kind: "individual" | "combined";
  clip_ids: number[];
  options: Record<string, unknown>;
  status: string;
  output_dir: string | null;
  files: ExportFile[];
  zip_path: string | null;
  approved_by_user: boolean;
  created_at: string;
  job: Job | null;
  video_title: string | null;
}

export type AnalysisMode = "important" | "let_speak" | "topic" | "breaking";

export interface RuntimeSettings {
  ai_provider: "anthropic" | "openai" | "heuristic";
  anthropic_model: string;
  openai_model: string;
  ai_effort: "low" | "medium" | "high" | "xhigh" | "max";
  ai_refusal_fallback: boolean;
  ai_chunk_chars: number;
  ai_chunk_overlap_chars: number;
  whisper_model: string;
  whisper_device: "auto" | "cpu" | "cuda";
  whisper_compute_type: string;
  transcription_language: "auto_prefer_ht" | "ht" | "fr" | "en" | "auto" | "multilingual";
  vad_filter: boolean;
  speaker_identification: boolean;
  auto_transcribe: boolean;
  num_clips: number;
  min_clip_seconds: number;
  max_clip_seconds: number | null;
  importance_threshold: number;
  export_preset: "youtube_1080p" | "original";
  export_dir: string | null;
  video_bitrate_mbps: number;
  normalize_audio: boolean;
  burn_subtitles: boolean;
  subtitle_font_size: number;
  subtitle_position: "bottom" | "top";
  logo_path: string | null;
  logo_position: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  intro_video_path: string | null;
  outro_video_path: string | null;
  channel_name: string;
  max_storage_gb: number;
  create_preview_proxy: boolean;
}

export interface SettingsResponse {
  settings: RuntimeSettings;
  api_keys: Record<"anthropic" | "openai", { configured: boolean; hint: string | null; env_var: string }>;
  options: { whisper_models: string[]; anthropic_models: string[]; openai_models: string[] };
  system: {
    ffmpeg: string | null;
    ffprobe: string | null;
    cuda_devices: number;
    storage_used_bytes: number;
    data_dir: string;
    disk_free_bytes: number;
  };
}

export function apiBase(): string {
  const env = process.env.NEXT_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, "");
  if (typeof window !== "undefined") return `${window.location.protocol}//${window.location.hostname}:8000`;
  return "http://localhost:8000";
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function detailMessage(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => (typeof d === "object" && d && "msg" in d ? `${(d as { loc?: unknown[] }).loc?.slice(-1)}: ${(d as { msg: string }).msg}` : String(d))).join("; ");
  return JSON.stringify(detail);
}

export async function api<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  let res: Response;
  try {
    res = await fetch(`${apiBase()}${path}`, {
      ...rest,
      headers: json !== undefined ? { "Content-Type": "application/json", ...(rest.headers ?? {}) } : rest.headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, `Cannot reach the backend at ${apiBase()}. Is it running? (./start.sh)`);
  }
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.detail) msg = detailMessage(body.detail);
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, msg);
  }
  return (await res.json()) as T;
}

export const mediaUrl = (videoId: number) => `${apiBase()}/api/videos/${videoId}/media`;
export const thumbUrl = (videoId: number, bust?: string) => `${apiBase()}/api/videos/${videoId}/thumbnail${bust ? `?v=${encodeURIComponent(bust)}` : ""}`;
export const clipThumbUrl = (clip: Clip) => `${apiBase()}/api/clips/${clip.id}/thumbnail?s=${clip.start}`;
export const exportFileUrl = (exportId: number, relpath: string, download = false) =>
  `${apiBase()}/api/exports/${exportId}/files/${relpath.split("/").map(encodeURIComponent).join("/")}${download ? "?download=true" : ""}`;
export const exportZipUrl = (exportId: number) => `${apiBase()}/api/exports/${exportId}/zip`;

/** Upload with progress via XHR (fetch has no upload progress). */
export function uploadFiles(files: File[], onProgress: (fraction: number) => void): Promise<{ results: UploadResult[] }> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f, f.name));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${apiBase()}/api/videos/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(body);
        else reject(new ApiError(xhr.status, detailMessage(body.detail ?? xhr.statusText)));
      } catch {
        reject(new ApiError(xhr.status, xhr.statusText || "Upload failed"));
      }
    };
    xhr.onerror = () => reject(new ApiError(0, `Upload failed: cannot reach ${apiBase()}`));
    xhr.send(form);
  });
}

export interface UploadResult {
  filename: string;
  error?: string;
  duplicate?: boolean;
  message?: string;
  job_id?: number;
  video?: Video;
}

export const JOB_LABELS: Record<string, string> = {
  ingest_url: "Download",
  process: "Media processing",
  transcribe: "Transcription",
  analyze: "AI analysis",
  export: "Export",
};

export const MODE_LABELS: Record<AnalysisMode, { label: string; ht: string; description: string }> = {
  important: { label: "Important Moments", ht: "Moman enpòtan", description: "The most newsworthy moments across the whole video." },
  let_speak: { label: "Let the Person Speak", ht: "Kite moun nan pale", description: "Long, uninterrupted statements with minimal editing." },
  topic: { label: "Topic Search", ht: "Chèche yon sijè", description: "Every section about a person, event, subject or keyword." },
  breaking: { label: "Breaking News", ht: "Dènye nouvèl", description: "New announcements, urgent developments and revelations." },
};

export const CATEGORY_LABELS: Record<string, string> = {
  breaking_news: "Nouvèl cho",
  announcement: "Anons",
  political_declaration: "Deklarasyon politik",
  police_statement: "Lapolis",
  interview: "Entèvyou",
  eyewitness_account: "Temwayaj",
  revelation: "Revelasyon",
  new_development: "Nouvo devlopman",
  explanation: "Eksplikasyon",
  question_answer: "Kesyon/Repons",
  statement: "Deklarasyon",
  emotional_newsworthy: "Moman emosyonèl",
  other: "Lòt",
};

export const VERIFICATION_LABELS: Record<string, { label: string; variant: "success" | "info" | "warning" | "destructive" | "secondary" }> = {
  confirmed_fact: { label: "Confirmed fact", variant: "success" },
  attributed_claim: { label: "Attributed claim", variant: "info" },
  opinion: { label: "Opinion", variant: "secondary" },
  unverified_allegation: { label: "Unverified allegation", variant: "destructive" },
  mixed: { label: "Mixed", variant: "warning" },
  unverified: { label: "Not verified", variant: "warning" },
};

export const PERMISSION_LABELS: Record<PermissionStatus, string> = {
  unknown: "Unknown — not yet checked",
  own_content: "Our own content",
  permission_granted: "Permission granted",
  fair_use_review: "Fair use / news reporting — under review",
  not_permitted: "Not permitted to republish",
};

export const SKIP_LABELS: Record<string, string> = {
  greeting: "Greeting",
  subscription_request: "Subscribe request",
  advertisement: "Advertisement",
  sponsorship: "Sponsorship",
  music_break: "Music",
  unrelated_conversation: "Unrelated",
  repetition: "Repetition",
  silence: "Silence / no speech",
  technical_interruption: "Technical issue",
};
