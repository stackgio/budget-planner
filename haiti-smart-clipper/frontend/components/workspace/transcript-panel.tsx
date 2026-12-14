"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, Download, Loader2, Pencil, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api, apiBase, type Sentence, type Transcript } from "@/lib/api";
import { cn, fmtTime } from "@/lib/utils";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const LANG_NAMES: Record<string, string> = { ht: "Kreyòl ayisyen", fr: "Français", en: "English", es: "Español" };

export function TranscriptPanel({
  videoId,
  transcript,
  currentTime,
  range,
  onSeek,
  onUpdated,
  onSetStart,
  onSetEnd,
}: {
  videoId: number;
  transcript: Transcript;
  currentTime: number;
  range: { start: number; end: number } | null;
  onSeek: (t: number) => void;
  onUpdated: (t: Transcript) => void;
  onSetStart?: (s: Sentence) => void;
  onSetEnd?: (s: Sentence) => void;
}) {
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [follow, setFollow] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const terms = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);
  const visible = useMemo(() => {
    let list = transcript.sentences;
    if (lowOnly) list = list.filter((s) => s.low_confidence);
    if (terms.length) list = list.filter((s) => terms.every((t) => normalize(s.text).includes(t)));
    return list;
  }, [transcript.sentences, lowOnly, terms]);

  const activeId = useMemo(() => {
    const s = transcript.sentences.find((x) => currentTime >= x.start && currentTime < x.end + 0.05);
    return s?.id ?? null;
  }, [transcript.sentences, currentTime]);

  useEffect(() => {
    if (!follow || activeId == null || editing != null || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-sid="${activeId}"]`);
    if (!el) return;
    const box = listRef.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < box.top + 20 || r.bottom > box.bottom - 20) listRef.current.scrollTop += r.top - box.top - box.height / 3;
  }, [activeId, follow, editing]);

  const save = async (s: Sentence) => {
    setSaving(true);
    try {
      await api(`/api/videos/${videoId}/transcript/sentences/${s.id}`, { method: "PATCH", json: { text: draft } });
      onUpdated({
        ...transcript,
        edited: true,
        sentences: transcript.sentences.map((x) => (x.id === s.id ? { ...x, text: draft.trim(), edited: true, low_confidence: false, original_text: x.original_text ?? x.text } : x)),
        low_confidence_count: transcript.low_confidence_count - (s.low_confidence ? 1 : 0),
      });
      setEditing(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const highlight = (text: string) => {
    if (!terms.length) return text;
    // Highlight on the accent-insensitive form while keeping the original characters (NFD keeps index alignment for Latin text).
    const norm = normalize(text);
    if (norm.length !== text.length) return text;
    const marks = new Array(text.length).fill(false);
    for (const t of terms) {
      let i = norm.indexOf(t);
      while (i >= 0) {
        for (let k = i; k < i + t.length; k++) marks[k] = true;
        i = norm.indexOf(t, i + t.length);
      }
    }
    const parts: React.ReactNode[] = [];
    let i = 0;
    while (i < text.length) {
      const m = marks[i];
      let j = i;
      while (j < text.length && marks[j] === m) j++;
      parts.push(m ? <mark key={i} className="rounded bg-warning/40 text-foreground">{text.slice(i, j)}</mark> : text.slice(i, j));
      i = j;
    }
    return parts;
  };

  const lang = transcript.language;
  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="info">{lang ? LANG_NAMES[lang] ?? lang : "Mixed languages"}</Badge>
        {(() => {
          const d = transcript.language_detail as { detected?: string; detected_probability?: number };
          if (d?.detected && lang && d.detected !== lang)
            return <span title="Whisper's language detector is unreliable for Kreyòl; the transcription language was chosen by your preference setting.">chosen by preference (detector guessed “{d.detected}” {Math.round((d.detected_probability ?? 0) * 100)}%)</span>;
          return transcript.language_probability != null ? <span>{Math.round(transcript.language_probability * 100)}% detection confidence</span> : null;
        })()}
        <span>· Whisper {transcript.model}</span>
        <span>· {transcript.sentences.length} sentences</span>
        {transcript.low_confidence_count > 0 && (
          <Badge variant="warning">
            <AlertTriangle /> {transcript.low_confidence_count} low-confidence
          </Badge>
        )}
        <div className="ml-auto flex gap-1">
          <Button size="xs" variant="outline" asChild>
            <a href={`${apiBase()}/api/videos/${videoId}/transcript/srt`} download>
              <Download /> SRT
            </a>
          </Button>
          <Button size="xs" variant="outline" asChild>
            <a href={`${apiBase()}/api/videos/${videoId}/transcript/txt`} download>
              <Download /> TXT
            </a>
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the transcript (accents optional)…" className="pl-8" data-testid="transcript-search" />
        </div>
        <label className="flex items-center gap-1.5 text-xs whitespace-nowrap">
          <Switch checked={lowOnly} onCheckedChange={setLowOnly} /> Low confidence
        </label>
        <label className="flex items-center gap-1.5 text-xs whitespace-nowrap">
          <Switch checked={follow} onCheckedChange={setFollow} /> Follow
        </label>
      </div>
      {terms.length > 0 && <p className="text-xs text-muted-foreground">{visible.length} matching sentence(s)</p>}
      <div ref={listRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto rounded-md border bg-background/40" data-testid="transcript-list">
        {visible.length === 0 && <p className="p-4 text-sm text-muted-foreground">No sentences match.</p>}
        {visible.map((s) => {
          const inRange = range && s.end > range.start + 0.05 && s.start < range.end - 0.05;
          const active = s.id === activeId;
          return (
            <div
              key={s.id}
              data-sid={s.id}
              className={cn(
                "sentence-row group flex gap-3 border-b border-border/40 px-3 py-2 text-sm transition-colors",
                active ? "bg-primary/15" : inRange ? "bg-haiti-red/10" : "hover:bg-accent/40",
                s.low_confidence && "border-l-2 border-l-warning",
              )}
            >
              <button type="button" onClick={() => onSeek(s.start)} className="shrink-0 pt-0.5 font-mono text-xs text-primary tabular-nums hover:underline" title="Play from here">
                {fmtTime(s.start)}
              </button>
              <div className="min-w-0 flex-1">
                {editing === s.id ? (
                  <div className="space-y-1.5">
                    <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} autoFocus />
                    <div className="flex gap-1">
                      <Button size="xs" onClick={() => save(s)} disabled={saving || !draft.trim()}>
                        {saving ? <Loader2 className="animate-spin" /> : <Check />} Save
                      </Button>
                      <Button size="xs" variant="ghost" onClick={() => setEditing(null)}>
                        <X /> Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="cursor-pointer leading-relaxed" onClick={() => onSeek(s.start)}>
                    {highlight(s.text)}
                  </p>
                )}
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span>S{s.id}</span>
                  {s.speaker && <span>{s.speaker}</span>}
                  {s.language && s.language !== lang && <span className="uppercase">{s.language}</span>}
                  {s.low_confidence && (
                    <span className="text-warning" title={s.low_words.length ? `Uncertain words: ${s.low_words.join(", ")}` : undefined}>
                      Low confidence{s.low_words.length ? `: ${s.low_words.slice(0, 4).join(", ")}` : ""} — please check
                    </span>
                  )}
                  {s.edited && <span className="text-success">edited</span>}
                  <span className="ml-auto flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {onSetStart && (
                      <button type="button" className="hover:text-foreground" onClick={() => onSetStart(s)}>
                        Set clip start
                      </button>
                    )}
                    {onSetEnd && (
                      <button type="button" className="hover:text-foreground" onClick={() => onSetEnd(s)}>
                        · Set clip end
                      </button>
                    )}
                    <button
                      type="button"
                      className="hover:text-foreground"
                      onClick={() => {
                        setEditing(s.id);
                        setDraft(s.text);
                      }}
                      aria-label="Edit sentence"
                    >
                      <Pencil className="ml-1 inline size-3" /> Edit
                    </button>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
