"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, Crosshair, Loader2, Play, RotateCcw, Save, Scissors, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, CATEGORY_LABELS, VERIFICATION_LABELS, type Clip, type Sentence } from "@/lib/api";
import { fmtPrecise, fmtTime, parseTime } from "@/lib/utils";
import { RangeEditor } from "./timeline";

/** Text field that accepts HH:MM:SS.mmm and commits on blur / Enter. */
function TimeInput({ value, onCommit, label, testId }: { value: number; onCommit: (v: number) => void; label: string; testId?: string }) {
  const [text, setText] = useState(fmtPrecise(value));
  const [bad, setBad] = useState(false);
  useEffect(() => {
    setText(fmtPrecise(value));
    setBad(false);
  }, [value]);
  const commit = () => {
    const v = parseTime(text);
    if (v == null) {
      setBad(true);
      return;
    }
    setBad(false);
    onCommit(v);
  };
  return (
    <Input
      aria-label={label}
      data-testid={testId}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
      className={`w-36 font-mono tabular-nums ${bad ? "border-destructive" : ""}`}
    />
  );
}

export function ClipEditor({
  clip,
  duration,
  peaks,
  sentences,
  currentTime,
  draft,
  setDraft,
  onSeek,
  onPlayRange,
  onSaved,
  onSplit,
  onClose,
}: {
  clip: Clip;
  duration: number;
  peaks: number[] | null;
  sentences: Sentence[];
  currentTime: number;
  draft: { start: number; end: number };
  setDraft: (d: { start: number; end: number }) => void;
  onSeek: (t: number) => void;
  onPlayRange: (start: number, end: number) => void;
  onSaved: (c: Clip) => void;
  onSplit: (clips: Clip[]) => void;
  onClose: () => void;
}) {
  const [meta, setMeta] = useState(() => pickMeta(clip));
  const [saving, setSaving] = useState(false);
  useEffect(() => setMeta(pickMeta(clip)), [clip]);

  const clamp = (s: number, e: number) => {
    s = Math.max(0, Math.min(s, duration));
    e = Math.max(0, Math.min(e, duration));
    if (e - s < 0.1) return null;
    return { start: s, end: e };
  };
  const set = (s: number, e: number) => {
    const r = clamp(s, e);
    if (r) setDraft(r);
    else toast.error("The end must be at least 0.1 s after the start and inside the video.");
  };
  const nudge = (which: "start" | "end", d: number) => (which === "start" ? set(draft.start + d, draft.end) : set(draft.start, draft.end + d));

  const sentenceAt = (t: number) => sentences.find((s) => t >= s.start && t <= s.end) ?? null;
  const snapToSentences = () => {
    const a = sentenceAt(draft.start) ?? sentences.find((s) => s.start >= draft.start);
    const b = sentenceAt(draft.end) ?? [...sentences].reverse().find((s) => s.end <= draft.end);
    if (!a || !b) return;
    set(Math.min(a.start, draft.start), Math.max(b.end, draft.end));
  };

  const dirtyRange = Math.abs(draft.start - clip.start) > 0.0005 || Math.abs(draft.end - clip.end) > 0.0005;
  const dirtyMeta = JSON.stringify(meta) !== JSON.stringify(pickMeta(clip));
  const midSentence = [draft.start, draft.end].some((t, i) => {
    const s = sentenceAt(t);
    return s && (i === 0 ? t - s.start > 0.6 : s.end - t > 0.6);
  });

  const save = async () => {
    setSaving(true);
    try {
      const c = await api<Clip>(`/api/clips/${clip.id}`, { method: "PATCH", json: { ...meta, start: draft.start, end: draft.end } });
      onSaved(c);
      toast.success("Clip saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const split = async () => {
    if (dirtyRange) return toast.error("Save or revert your timing changes before splitting.");
    if (currentTime <= clip.start + 0.2 || currentTime >= clip.end - 0.2) return toast.error("Move the playhead inside the clip to split it there.");
    try {
      const parts = await api<Clip[]>(`/api/clips/${clip.id}/split`, { method: "POST", json: { at: currentTime } });
      onSplit(parts);
      toast.success(`Split at ${fmtTime(currentTime, true)}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-3" data-testid="clip-editor">
      <div className="flex items-center gap-2">
        <Input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} className="font-medium" aria-label="Clip title" />
        <Button size="icon-sm" variant="ghost" onClick={onClose} aria-label="Close editor">
          <X />
        </Button>
      </div>

      <RangeEditor duration={duration} peaks={peaks} start={draft.start} end={draft.end} sentences={sentences} currentTime={currentTime} onChange={(s, e) => setDraft({ start: s, end: e })} onSeek={onSeek} />

      <div className="flex flex-wrap items-end gap-4">
        {(["start", "end"] as const).map((k) => (
          <div key={k} className="space-y-1">
            <Label className="text-xs">{k === "start" ? "Start" : "End"}</Label>
            <div className="flex items-center gap-1">
              <TimeInput label={`Clip ${k}`} testId={`time-${k}`} value={draft[k]} onCommit={(v) => (k === "start" ? set(v, draft.end) : set(draft.start, v))} />
              {[-1, -0.1, 0.1, 1].map((d) => (
                <Button key={d} size="xs" variant="outline" className="w-10 px-0" onClick={() => nudge(k, d)}>
                  {d > 0 ? "+" : "−"}
                  {Math.abs(d)}
                </Button>
              ))}
              <Button size="xs" variant="outline" onClick={() => (k === "start" ? set(currentTime, draft.end) : set(draft.start, currentTime))} title="Set to playhead">
                <Crosshair />
              </Button>
            </div>
          </div>
        ))}
        <div className="space-y-1 text-sm">
          <Label className="text-xs">Duration</Label>
          <div className="h-8 font-mono leading-8 tabular-nums">{fmtTime(draft.end - draft.start, true)}</div>
        </div>
      </div>

      {midSentence && (
        <p className="flex items-center gap-1.5 text-xs text-warning">
          <AlertTriangle className="size-3.5" /> A boundary falls in the middle of a sentence. Use “Snap to full sentences” unless the cut is intentional.
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" variant="secondary" onClick={() => onPlayRange(draft.start, draft.end)}>
          <Play /> Preview
        </Button>
        <Button size="sm" variant="secondary" onClick={() => onPlayRange(draft.start, Math.min(draft.end, draft.start + 3))}>
          Play first 3 s
        </Button>
        <Button size="sm" variant="secondary" onClick={() => onPlayRange(Math.max(draft.start, draft.end - 3), draft.end)}>
          Play last 3 s
        </Button>
        <Button size="sm" variant="outline" onClick={snapToSentences}>
          Snap to full sentences
        </Button>
        <Button size="sm" variant="outline" onClick={split}>
          <Scissors /> Split at playhead
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setDraft({ start: clip.start, end: clip.end })} disabled={!dirtyRange}>
          <RotateCcw /> Revert
        </Button>
        <Button size="sm" className="ml-auto" onClick={save} disabled={saving || (!dirtyRange && !dirtyMeta)} data-testid="save-clip">
          {saving ? <Loader2 className="animate-spin" /> : <Save />} Save clip
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-xs">YouTube title (Kreyòl)</Label>
          <Input value={meta.youtube_title_ht} onChange={(e) => setMeta({ ...meta, youtube_title_ht: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Category</Label>
            <Select value={meta.category} onValueChange={(v) => setMeta({ ...meta, category: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([k, l]) => (
                  <SelectItem key={k} value={k}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Verification</Label>
            <Select value={meta.verification_status} onValueChange={(v) => setMeta({ ...meta, verification_status: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(VERIFICATION_LABELS).map(([k, l]) => (
                  <SelectItem key={k} value={k}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Summary (Kreyòl)</Label>
          <Textarea rows={3} value={meta.summary_ht} onChange={(e) => setMeta({ ...meta, summary_ht: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Intro (Kreyòl)</Label>
          <Textarea rows={3} value={meta.intro_ht} onChange={(e) => setMeta({ ...meta, intro_ht: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Verification notes</Label>
          <Textarea rows={2} value={meta.verification_notes} onChange={(e) => setMeta({ ...meta, verification_notes: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Why it matters</Label>
          <p className="rounded-md border bg-background/40 p-2 text-xs text-muted-foreground">{clip.reason || "—"}</p>
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Transcript of the saved clip</Label>
        <p className="scroll-thin max-h-32 overflow-y-auto rounded-md border bg-background/40 p-2 text-xs leading-relaxed">{clip.transcript_text || "—"}</p>
      </div>
    </div>
  );
}

function pickMeta(c: Clip) {
  return {
    title: c.title,
    summary_ht: c.summary_ht,
    youtube_title_ht: c.youtube_title_ht,
    intro_ht: c.intro_ht,
    category: c.category,
    verification_status: c.verification_status,
    verification_notes: c.verification_notes,
  };
}
