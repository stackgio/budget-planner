"use client";
import { useEffect, useState } from "react";
import { Check, HardDrive, KeyRound, Loader2, Save, Trash2, Upload, Zap } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api, apiBase, type RuntimeSettings, type SettingsResponse } from "@/lib/api";
import { fmtBytes } from "@/lib/utils";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Pick<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsResponse | null>(null);
  const [s, setS] = useState<RuntimeSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [keys, setKeys] = useState({ anthropic: "", openai: "" });
  const [testing, setTesting] = useState(false);

  const load = async () => {
    try {
      const d = await api<SettingsResponse>("/api/settings");
      setData(d);
      setS(d.settings);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  useEffect(() => {
    load();
  }, []);

  if (error) return <div className="m-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>;
  if (!s || !data) return <div className="p-6 text-sm text-muted-foreground">Loading settings…</div>;

  const set = <K extends keyof RuntimeSettings>(k: K, v: RuntimeSettings[K]) => setS({ ...s, [k]: v });
  const num = (v: string) => (v === "" ? 0 : Number(v));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api<{ settings: RuntimeSettings }>("/api/settings", { method: "PUT", json: s });
      setS(r.settings);
      toast.success("Settings saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const saveKey = async (provider: "anthropic" | "openai") => {
    try {
      await api("/api/settings/api-key", { method: "PUT", json: { provider, key: keys[provider] } });
      setKeys({ ...keys, [provider]: "" });
      toast.success(keys[provider] ? "API key saved to backend/.env" : "API key removed");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const testAi = async () => {
    setTesting(true);
    try {
      await api("/api/settings", { method: "PUT", json: s });
      const r = await api<{ provider: string; model: string; reply: string }>("/api/settings/test-ai", { method: "POST" });
      toast.success(`${r.provider} / ${r.model} answered: “${r.reply}”`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setTesting(false);
    }
  };

  const uploadAsset = async (kind: "logo" | "intro" | "outro", file: File) => {
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${apiBase()}/api/settings/assets/${kind}`, { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body.detail ?? res.statusText);
      setS(body.settings);
      toast.success(`${kind} saved`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const removeAsset = async (kind: "logo" | "intro" | "outro") => {
    const r = await api<{ settings: RuntimeSettings }>(`/api/settings/assets/${kind}`, { method: "DELETE" });
    setS(r.settings);
  };

  const asset = (kind: "logo" | "intro" | "outro", path: string | null, accept: string) => (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate rounded-md border bg-background/40 px-3 py-2 text-xs text-muted-foreground">{path ?? "None"}</span>
      <Button size="sm" variant="secondary" asChild>
        <label className="cursor-pointer">
          <Upload /> Choose
          <input type="file" hidden accept={accept} onChange={(e) => e.target.files?.[0] && uploadAsset(kind, e.target.files[0])} />
        </label>
      </Button>
      {path && (
        <Button size="icon-sm" variant="ghost" onClick={() => removeAsset(kind)} aria-label={`Remove ${kind}`}>
          <Trash2 />
        </Button>
      )}
    </div>
  );

  const providerKey = s.ai_provider === "openai" ? "openai" : "anthropic";

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">Stored locally in SQLite; API keys are stored only in backend/.env.</p>
        </div>
        <Button onClick={save} disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />} Save settings
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="size-4 text-primary" /> AI analysis
          </CardTitle>
          <CardDescription>Claude or OpenAI reads the transcript in two passes (discovery, then editorial refinement). Without a key, a clearly labelled local heuristic is used.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Provider">
            <Pick value={s.ai_provider} onChange={(v) => set("ai_provider", v)} options={[["anthropic", "Claude (Anthropic)"], ["openai", "OpenAI"], ["heuristic", "Local heuristic only (no AI)"]]} />
          </Field>
          {s.ai_provider === "anthropic" && (
            <Field label="Claude model" hint="Any model ID your key can use.">
              <Input list="anthropic-models" value={s.anthropic_model} onChange={(e) => set("anthropic_model", e.target.value)} />
              <datalist id="anthropic-models">{data.options.anthropic_models.map((m) => <option key={m} value={m} />)}</datalist>
            </Field>
          )}
          {s.ai_provider === "openai" && (
            <Field label="OpenAI model">
              <Input list="openai-models" value={s.openai_model} onChange={(e) => set("openai_model", e.target.value)} />
              <datalist id="openai-models">{data.options.openai_models.map((m) => <option key={m} value={m} />)}</datalist>
            </Field>
          )}
          {s.ai_provider === "anthropic" && (
            <>
              <Field label="Effort" hint="Higher effort = deeper editorial reasoning, more tokens.">
                <Pick value={s.ai_effort} onChange={(v) => set("ai_effort", v)} options={[["low", "Low"], ["medium", "Medium"], ["high", "High (recommended)"], ["xhigh", "Extra high"], ["max", "Max"]]} />
              </Field>
              <Field label="Refusal fallback" hint="If Claude declines a passage, retry on a fallback model server-side.">
                <Switch checked={s.ai_refusal_fallback} onCheckedChange={(v) => set("ai_refusal_fallback", v)} />
              </Field>
            </>
          )}
          {s.ai_provider !== "heuristic" && (
            <div className="space-y-1.5 md:col-span-2">
              <Label className="flex items-center gap-2">
                <KeyRound className="size-3.5" /> {providerKey === "anthropic" ? "Anthropic" : "OpenAI"} API key
                {data.api_keys[providerKey].configured ? <Badge variant="success"><Check /> configured {data.api_keys[providerKey].hint}</Badge> : <Badge variant="warning">not set</Badge>}
              </Label>
              <div className="flex gap-2">
                <Input type="password" autoComplete="off" placeholder={`Paste key (saved as ${data.api_keys[providerKey].env_var} in backend/.env)`} value={keys[providerKey]} onChange={(e) => setKeys({ ...keys, [providerKey]: e.target.value })} />
                <Button variant="secondary" onClick={() => saveKey(providerKey)}>
                  {keys[providerKey] ? "Save key" : "Remove key"}
                </Button>
                <Button variant="outline" onClick={testAi} disabled={testing || !data.api_keys[providerKey].configured}>
                  {testing && <Loader2 className="animate-spin" />} Test
                </Button>
              </div>
            </div>
          )}
          <Field label="Chunk size (characters)" hint="Long transcripts are split into overlapping chunks.">
            <Input type="number" value={s.ai_chunk_chars} onChange={(e) => set("ai_chunk_chars", num(e.target.value))} />
          </Field>
          <Field label="Chunk overlap (characters)">
            <Input type="number" value={s.ai_chunk_overlap_chars} onChange={(e) => set("ai_chunk_overlap_chars", num(e.target.value))} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transcription (Faster-Whisper)</CardTitle>
          <CardDescription>Original language is always preserved; Kreyòl is never translated.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Whisper model" hint="large-v3 gives the best Kreyòl accuracy; smaller models are faster on CPU.">
            <Pick value={s.whisper_model} onChange={(v) => set("whisper_model", v)} options={data.options.whisper_models.map((m) => [m, m])} />
          </Field>
          <Field label="Processing device" hint={`CUDA GPUs detected: ${data.system.cuda_devices}`}>
            <Pick value={s.whisper_device} onChange={(v) => set("whisper_device", v)} options={[["auto", "Auto (GPU if available)"], ["cpu", "CPU"], ["cuda", "GPU (CUDA)"]]} />
          </Field>
          <Field label="Transcription language">
            <Pick
              value={s.transcription_language}
              onChange={(v) => set("transcription_language", v)}
              options={[
                ["auto_prefer_ht", "Auto-detect, prefer Haitian Creole (default)"],
                ["ht", "Haitian Creole only"],
                ["multilingual", "Mixed: detect per segment (Kreyòl/French/English)"],
                ["fr", "French"],
                ["en", "English"],
                ["auto", "Auto-detect (no preference)"],
              ]}
            />
          </Field>
          <Field label="Compute type" hint="auto = int8 on CPU, float16 on GPU">
            <Input value={s.whisper_compute_type} onChange={(e) => set("whisper_compute_type", e.target.value)} />
          </Field>
          <div className="flex flex-col gap-3">
            <Label className="justify-between">Voice activity detection <Switch checked={s.vad_filter} onCheckedChange={(v) => set("vad_filter", v)} /></Label>
            <Label className="justify-between">Transcribe automatically after upload <Switch checked={s.auto_transcribe} onCheckedChange={(v) => set("auto_transcribe", v)} /></Label>
            <Label className="justify-between">Speaker identification (needs pyannote + HF_TOKEN) <Switch checked={s.speaker_identification} onCheckedChange={(v) => set("speaker_identification", v)} /></Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clip selection</CardTitle>
          <CardDescription>There is no maximum clip length unless you set one. Complete statements are never cut mid-sentence.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <Field label="Recommended clips">
            <Input type="number" min={1} max={100} value={s.num_clips} onChange={(e) => set("num_clips", num(e.target.value))} />
          </Field>
          <Field label="Minimum duration (s)">
            <Input type="number" min={0} value={s.min_clip_seconds} onChange={(e) => set("min_clip_seconds", num(e.target.value))} />
          </Field>
          <Field label="Maximum duration (s)" hint="Empty = unlimited">
            <Input type="number" min={1} placeholder="Unlimited" value={s.max_clip_seconds ?? ""} onChange={(e) => set("max_clip_seconds", e.target.value === "" ? null : Number(e.target.value))} />
          </Field>
          <Field label="Importance threshold (0-100)">
            <Input type="number" min={0} max={100} value={s.importance_threshold} onChange={(e) => set("importance_threshold", num(e.target.value))} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
          <CardDescription>FFmpeg, H.264/AAC MP4. YouTube preset: 1920×1080, 16:9, 30 fps, 48 kHz. Vertical footage is padded, never stretched or cropped.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Resolution">
            <Pick value={s.export_preset} onChange={(v) => set("export_preset", v)} options={[["youtube_1080p", "YouTube 1080p (1920×1080, 30 fps)"], ["original", "Original quality (source resolution & frame rate)"]]} />
          </Field>
          <Field label="Video bitrate (Mbps)" hint="8–12 Mbps for the YouTube preset">
            <Input type="number" min={8} max={12} step={0.5} value={s.video_bitrate_mbps} onChange={(e) => set("video_bitrate_mbps", num(e.target.value))} />
          </Field>
          <Field label="Export directory" hint="Empty = backend/data/exports">
            <Input placeholder="backend/data/exports" value={s.export_dir ?? ""} onChange={(e) => set("export_dir", e.target.value || null)} />
          </Field>
          <Field label="Channel name (for credits)">
            <Input value={s.channel_name} onChange={(e) => set("channel_name", e.target.value)} />
          </Field>
          <div className="flex flex-col gap-3">
            <Label className="justify-between">Burn in subtitles by default <Switch checked={s.burn_subtitles} onCheckedChange={(v) => set("burn_subtitles", v)} /></Label>
            <Label className="justify-between">Normalize audio loudness <Switch checked={s.normalize_audio} onCheckedChange={(v) => set("normalize_audio", v)} /></Label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Subtitle size (px @1080p)">
              <Input type="number" min={20} max={120} value={s.subtitle_font_size} onChange={(e) => set("subtitle_font_size", num(e.target.value))} />
            </Field>
            <Field label="Subtitle position">
              <Pick value={s.subtitle_position} onChange={(v) => set("subtitle_position", v)} options={[["bottom", "Bottom"], ["top", "Top"]]} />
            </Field>
          </div>
          <Field label="Channel logo (PNG with transparency recommended)">{asset("logo", s.logo_path, ".png,.jpg,.jpeg,.webp")}</Field>
          <Field label="Logo position">
            <Pick value={s.logo_position} onChange={(v) => set("logo_position", v)} options={[["top-right", "Top right"], ["top-left", "Top left"], ["bottom-right", "Bottom right"], ["bottom-left", "Bottom left"]]} />
          </Field>
          <Field label="Intro video (optional)">{asset("intro", s.intro_video_path, ".mp4,.mov,.mkv,.webm")}</Field>
          <Field label="Outro video (optional)">{asset("outro", s.outro_video_path, ".mp4,.mov,.mkv,.webm")}</Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="size-4 text-primary" /> Storage & system
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Storage limit (GB)" hint={`Using ${fmtBytes(data.system.storage_used_bytes)} · ${fmtBytes(data.system.disk_free_bytes)} free on disk`}>
            <Input type="number" min={1} value={s.max_storage_gb} onChange={(e) => set("max_storage_gb", num(e.target.value))} />
          </Field>
          <Label className="justify-between self-center">Create browser preview proxies for MKV/MOV <Switch checked={s.create_preview_proxy} onCheckedChange={(v) => set("create_preview_proxy", v)} /></Label>
          <div className="space-y-1 text-xs text-muted-foreground md:col-span-2">
            <p>Data folder: {data.system.data_dir}</p>
            <p>FFmpeg: {data.system.ffmpeg ?? <span className="text-destructive">not found</span>} · FFprobe: {data.system.ffprobe ?? <span className="text-destructive">not found</span>}</p>
            <Button
              size="xs"
              variant="outline"
              onClick={async () => {
                const r = await api<{ removed: number }>("/api/maintenance/cleanup", { method: "POST" });
                toast.success(`Removed ${r.removed} temporary file(s)`);
                load();
              }}
            >
              Clean temporary files
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
