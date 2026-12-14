"use client";
import { useState } from "react";
import { AlertTriangle, Bot, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, MODE_LABELS, SKIP_LABELS, type AnalysisInfo, type AnalysisMode, type Job } from "@/lib/api";
import { cn, fmtTime } from "@/lib/utils";

export function AnalysisPanel({
  videoId,
  analysis,
  activeJob,
  hasTranscript,
  onStarted,
  onSeek,
}: {
  videoId: number;
  analysis: AnalysisInfo | null;
  activeJob: Job | null;
  hasTranscript: boolean;
  onStarted: () => void;
  onSeek: (t: number) => void;
}) {
  const [mode, setMode] = useState<AnalysisMode>(analysis?.mode ?? "important");
  const [topic, setTopic] = useState(analysis?.topic ?? "");
  const [numClips, setNumClips] = useState("");
  const [minS, setMinS] = useState("");
  const [maxS, setMaxS] = useState("");
  const [threshold, setThreshold] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const body: Record<string, unknown> = { mode };
      if (mode === "topic") body.topic = topic;
      if (numClips) body.num_clips = Number(numClips);
      if (minS) body.min_clip_seconds = Number(minS);
      if (maxS) body.max_clip_seconds = Number(maxS);
      if (threshold) body.importance_threshold = Number(threshold);
      await api(`/api/videos/${videoId}/analyze`, { method: "POST", json: body });
      toast.success(`${MODE_LABELS[mode].label} analysis started`);
      onStarted();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const running = activeJob?.type === "analyze";
  const stats = (analysis?.stats ?? {}) as Record<string, unknown>;
  const heuristic = analysis?.provider === "heuristic";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(MODE_LABELS) as AnalysisMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn("rounded-lg border p-2.5 text-left transition-colors", mode === m ? "border-primary bg-primary/10" : "hover:bg-accent/40")}
            data-testid={`mode-${m}`}
          >
            <div className="text-sm font-medium">{MODE_LABELS[m].label}</div>
            <div className="text-[11px] text-muted-foreground italic">{MODE_LABELS[m].ht}</div>
            <div className="mt-1 text-xs text-muted-foreground">{MODE_LABELS[m].description}</div>
          </button>
        ))}
      </div>
      {mode === "topic" && (
        <div className="space-y-1.5">
          <Label>Person, event, subject or keyword</Label>
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. lapolis, minis sante, Delmas…" />
        </div>
      )}
      <div className="grid grid-cols-4 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">Clips</Label>
          <Input type="number" min={1} placeholder="default" value={numClips} onChange={(e) => setNumClips(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Min s</Label>
          <Input type="number" min={0} placeholder="default" value={minS} onChange={(e) => setMinS(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Max s</Label>
          <Input type="number" min={1} placeholder="none" value={maxS} onChange={(e) => setMaxS(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Min score</Label>
          <Input type="number" min={0} max={100} placeholder="default" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
        </div>
      </div>
      <Button className="w-full" onClick={run} disabled={!hasTranscript || busy || running || (mode === "topic" && !topic.trim())} data-testid="run-analysis">
        {busy || running ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {running ? "Analyzing…" : analysis ? "Re-analyze (keeps clips you selected)" : "Find clips"}
      </Button>
      {!hasTranscript && <p className="text-xs text-muted-foreground">A transcript is needed first.</p>}

      {analysis && (
        <div className="space-y-3 rounded-lg border p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Bot className="size-4 text-primary" />
            <span className="font-medium">{MODE_LABELS[analysis.mode]?.label}</span>
            {analysis.topic && <Badge variant="secondary">“{analysis.topic}”</Badge>}
            <Badge variant={heuristic ? "warning" : "info"}>{heuristic ? "Local heuristic (no AI key)" : `${analysis.provider} · ${analysis.model}`}</Badge>
            {typeof stats.clips === "number" && <span className="text-muted-foreground">{stats.clips} clips</span>}
          </div>
          {heuristic && (
            <p className="flex gap-1.5 text-xs text-warning">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              These suggestions came from keyword and pause analysis, not from an AI model. Add a Claude or OpenAI key in Settings for editorial analysis, summaries and verification labels.
            </p>
          )}
          {analysis.global_summary && (
            <div>
              <div className="mb-1 text-xs font-medium text-muted-foreground">Rezime jeneral</div>
              <p className="text-sm leading-relaxed">{analysis.global_summary}</p>
            </div>
          )}
          {Array.isArray(stats.warnings) && stats.warnings.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-warning">
              {(stats.warnings as string[]).map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
          {analysis.skip_segments.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-medium text-muted-foreground">
                Suggested to skip ({analysis.skip_segments.length}) — recommendations only; nothing is removed automatically
              </div>
              <div className="scroll-thin max-h-48 space-y-1 overflow-y-auto">
                {analysis.skip_segments.map((s, i) => (
                  <button key={i} type="button" onClick={() => onSeek(s.start)} className="flex w-full items-start gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-accent/40">
                    <span className="font-mono text-primary tabular-nums">
                      {fmtTime(s.start)}–{fmtTime(s.end)}
                    </span>
                    <Badge variant="warning" className="shrink-0">
                      {SKIP_LABELS[s.kind] ?? s.kind}
                    </Badge>
                    <span className="text-muted-foreground">
                      {s.reason}
                      {s.needed_for_context && <span className="text-warning"> · may be needed for context</span>}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
