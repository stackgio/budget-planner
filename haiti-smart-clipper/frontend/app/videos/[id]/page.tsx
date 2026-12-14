"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Combine, Download, Flag, ListVideo, Loader2, Mic, Pause, Play, Plus, Square, X } from "lucide-react";
import { toast } from "sonner";
import { JobProgress, VideoStatusBadge } from "@/components/app/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalysisPanel } from "@/components/workspace/analysis-panel";
import { ClipCard } from "@/components/workspace/clip-card";
import { ClipEditor } from "@/components/workspace/clip-editor";
import { ExportDialog } from "@/components/workspace/export-dialog";
import { SourcePanel } from "@/components/workspace/source-panel";
import { OverviewTimeline } from "@/components/workspace/timeline";
import { TranscriptPanel } from "@/components/workspace/transcript-panel";
import { api, mediaUrl, PERMISSION_LABELS, type Clip, type Sentence, type Transcript, type VideoDetail } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { fmtTime } from "@/lib/utils";

type PlayRange = { start: number; end: number; label: string; clipId?: number };
const BUSY = ["pending", "downloading", "processing", "transcribing", "analyzing"];

export default function VideoWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = use(params);
  const id = Number(idParam);

  const video = useResource(() => api<VideoDetail>(`/api/videos/${id}`), [id], {
    poll: (d) => !d || !!d.active_job || BUSY.includes(d.status),
    interval: 1500,
  });
  const v = video.data;

  // ---------- transcript ----------
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const transcriptKey = `${v?.has_transcript}-${v?.jobs.find((j) => j.type === "transcribe" && j.status === "completed")?.id ?? 0}`;
  useEffect(() => {
    if (!v?.has_transcript) {
      setTranscript(null);
      return;
    }
    api<Transcript>(`/api/videos/${id}/transcript`)
      .then(setTranscript)
      .catch((e) => toast.error((e as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, transcriptKey]);
  const sentences: Sentence[] = useMemo(() => transcript?.sentences ?? [], [transcript]);

  // ---------- clips ----------
  const [clips, setClips] = useState<Clip[]>([]);
  const loadClips = useCallback(async () => {
    try {
      setClips(await api<Clip[]>(`/api/videos/${id}/clips`));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, [id]);
  const analysisKey = v?.latest_analysis?.id ?? 0;
  useEffect(() => {
    loadClips();
  }, [loadClips, analysisKey]);

  // ---------- player ----------
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [plan, setPlan] = useState<{ ranges: PlayRange[]; index: number } | null>(null);
  const planRef = useRef(plan);
  planRef.current = plan;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = videoRef.current;
      if (el) {
        const t = el.currentTime;
        setCurrentTime(t);
        const p = planRef.current;
        if (p && !el.paused) {
          const r = p.ranges[p.index];
          if (t >= r.end - 0.02) {
            if (p.index + 1 < p.ranges.length) {
              const next = { ranges: p.ranges, index: p.index + 1 };
              planRef.current = next;
              setPlan(next);
              el.currentTime = p.ranges[next.index].start;
            } else {
              el.pause();
              planRef.current = null;
              setPlan(null);
            }
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const seek = useCallback((t: number, play = false) => {
    const el = videoRef.current;
    if (!el) return;
    planRef.current = null;
    setPlan(null);
    el.currentTime = t;
    setCurrentTime(t);
    if (play) el.play().catch(() => undefined);
  }, []);

  const playRanges = useCallback((ranges: PlayRange[]) => {
    const el = videoRef.current;
    if (!el || !ranges.length) return;
    const p = { ranges, index: 0 };
    planRef.current = p;
    setPlan(p);
    el.currentTime = ranges[0].start;
    el.play().catch(() => undefined);
  }, []);

  const stopPlan = () => {
    videoRef.current?.pause();
    planRef.current = null;
    setPlan(null);
  };

  // ---------- editing ----------
  const [editingId, setEditingId] = useState<number | null>(null);
  const editing = clips.find((c) => c.id === editingId) ?? null;
  const [draft, setDraft] = useState<{ start: number; end: number } | null>(null);
  useEffect(() => {
    if (editing) setDraft({ start: editing.start, end: editing.end });
    else setDraft(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  const [markIn, setMarkIn] = useState<number | null>(null);
  const [markOut, setMarkOut] = useState<number | null>(null);

  const replaceClip = (c: Clip) => setClips((cs) => cs.map((x) => (x.id === c.id ? c : x)));

  const openEditor = (c: Clip) => {
    setEditingId(c.id);
    seek(c.start);
    document.getElementById("editor-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSelected = async (c: Clip, selected: boolean) => {
    const maxOrder = Math.max(0, ...clips.map((x) => x.sort_order));
    try {
      const updated = await api<Clip>(`/api/clips/${c.id}`, { method: "PATCH", json: selected ? { selected, sort_order: maxOrder + 1 } : { selected } });
      replaceClip(updated);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const deleteClip = async (c: Clip) => {
    if (!window.confirm(`Delete clip “${c.title}”?`)) return;
    try {
      await api(`/api/clips/${c.id}`, { method: "DELETE" });
      setClips((cs) => cs.filter((x) => x.id !== c.id));
      if (editingId === c.id) setEditingId(null);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const createCustom = async () => {
    if (markIn == null || markOut == null) return;
    try {
      const c = await api<Clip>(`/api/videos/${id}/clips`, { method: "POST", json: { start: Math.min(markIn, markOut), end: Math.max(markIn, markOut), title: "Klip manyèl" } });
      setClips((cs) => [c, ...cs]);
      setMarkIn(null);
      setMarkOut(null);
      setEditingId(c.id);
      toast.success("Custom clip created");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  // ---------- selection ----------
  const selected = useMemo(() => clips.filter((c) => c.selected).sort((a, b) => a.sort_order - b.sort_order || a.start - b.start), [clips]);
  const [sortBy, setSortBy] = useState<"score" | "time">("score");
  const listed = useMemo(() => [...clips].sort((a, b) => (sortBy === "score" ? b.importance - a.importance || a.start - b.start : a.start - b.start)), [clips, sortBy]);

  const move = async (index: number, dir: -1 | 1) => {
    const order = selected.map((c) => c.id);
    const j = index + dir;
    if (j < 0 || j >= order.length) return;
    [order[index], order[j]] = [order[j], order[index]];
    const rest = clips.filter((c) => !c.selected).sort((a, b) => a.sort_order - b.sort_order).map((c) => c.id);
    const all = [...order, ...rest];
    try {
      await api(`/api/videos/${id}/clips/reorder`, { method: "POST", json: { clip_ids: all } });
      setClips((cs) => cs.map((c) => ({ ...c, sort_order: all.indexOf(c.id) })));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const merge = async () => {
    const sorted = [...selected].sort((a, b) => a.start - b.start);
    const gaps = sorted.slice(1).some((c, i) => c.start - sorted[i].end > 1);
    if (gaps && !window.confirm("The selected clips are not adjacent. Merging creates one continuous clip that includes the footage between them. Continue?")) return;
    try {
      const m = await api<Clip>("/api/clips/merge", { method: "POST", json: { clip_ids: selected.map((c) => c.id) } });
      await loadClips();
      setEditingId(m.id);
      toast.success("Clips merged");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const [exportOpen, setExportOpen] = useState(false);
  const [exportClips, setExportClips] = useState<Clip[]>([]);
  const [exportKind, setExportKind] = useState<"individual" | "combined">("individual");
  const openExport = (list: Clip[], kind: "individual" | "combined") => {
    if (editing && draft && list.some((c) => c.id === editing.id) && (draft.start !== editing.start || draft.end !== editing.end)) {
      toast.warning("You have unsaved timing changes on the clip being edited. Save them first, or they will not be exported.");
    }
    setExportClips(list);
    setExportKind(kind);
    setExportOpen(true);
  };

  // ---------- transcription ----------
  const [txModel, setTxModel] = useState<string>("default");
  const transcribe = async (force: boolean) => {
    try {
      await api(`/api/videos/${id}/transcribe`, { method: "POST", json: { force, ...(txModel !== "default" ? { whisper_model: txModel } : {}) } });
      toast.success("Transcription started");
      video.reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  // ---------- keyboard ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || (e.target as HTMLElement)?.isContentEditable) return;
      const el = videoRef.current;
      if (!el) return;
      const frame = 1 / (v?.fps || 30);
      if (e.code === "Space") {
        e.preventDefault();
        if (el.paused) el.play().catch(() => undefined);
        else el.pause();
      } else if (e.key === "j") seek(Math.max(0, el.currentTime - 5));
      else if (e.key === "l") seek(el.currentTime + 5);
      else if (e.key === ",") seek(Math.max(0, el.currentTime - frame));
      else if (e.key === ".") seek(el.currentTime + frame);
      else if (e.key === "i") setMarkIn(el.currentTime);
      else if (e.key === "o") setMarkOut(el.currentTime);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seek, v?.fps]);

  if (video.error && !v) return <div className="m-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{video.error}</div>;
  if (!v) return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;

  const duration = v.duration ?? 0;
  const activeJob = v.active_job;
  const failed = v.jobs.find((j) => j.status === "failed" && !activeJob);
  const playable = !!v.duration && !["pending", "downloading", "processing"].includes(v.status);
  const range = draft ?? (plan ? plan.ranges[plan.index] : null);
  const activeClipId = editingId ?? plan?.ranges[plan.index]?.clipId ?? null;

  return (
    <div className="mx-auto max-w-[1600px] space-y-4 p-4 lg:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button size="icon-sm" variant="ghost" asChild>
          <Link href="/library" aria-label="Back to library">
            <ArrowLeft />
          </Link>
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-xl font-semibold" title={v.title}>
          {v.title}
        </h1>
        <VideoStatusBadge status={v.status} />
        <Badge variant={v.permission_status === "own_content" || v.permission_status === "permission_granted" ? "success" : "warning"}>
          <Flag /> {PERMISSION_LABELS[v.permission_status]}
        </Badge>
      </header>

      {(activeJob || failed) && (
        <Card className="py-3">
          <CardContent>{activeJob ? <JobProgress job={activeJob} onChange={video.reload} /> : failed && <JobProgress job={failed} onChange={video.reload} />}</CardContent>
        </Card>
      )}
      {v.status === "error" && v.error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{v.error}</div>}

      <div className="grid gap-4 xl:grid-cols-12">
        {/* ---------------- left: player, timeline, editor, transcript ---------------- */}
        <div className="space-y-4 xl:col-span-7">
          <Card className="gap-3 py-3">
            <CardContent className="space-y-3">
              <div className="relative overflow-hidden rounded-lg bg-black">
                {playable ? (
                  <video
                    ref={videoRef}
                    src={mediaUrl(v.id)}
                    controls
                    preload="metadata"
                    className="aspect-video w-full"
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    data-testid="player"
                  />
                ) : (
                  <div className="grid aspect-video place-items-center text-sm text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" /> Preparing media…
                    </span>
                  </div>
                )}
                {plan && (
                  <div className="absolute top-2 left-2 flex items-center gap-2 rounded-md bg-black/75 px-2 py-1 text-xs">
                    <ListVideo className="size-3.5 text-haiti-red" />
                    Previewing {plan.ranges.length > 1 ? `${plan.index + 1}/${plan.ranges.length}: ` : ""}
                    {plan.ranges[plan.index].label}
                    <button type="button" onClick={stopPlan} className="ml-1 text-muted-foreground hover:text-foreground" aria-label="Stop preview">
                      <Square className="size-3" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Button size="icon-sm" variant="secondary" onClick={() => (videoRef.current?.paused ? videoRef.current?.play() : videoRef.current?.pause())} aria-label="Play/pause">
                  {playing ? <Pause /> : <Play />}
                </Button>
                <span className="font-mono tabular-nums">
                  {fmtTime(currentTime, true)} / {fmtTime(duration)}
                </span>
                <span className="hidden text-muted-foreground md:inline">Space play · J/L ±5 s · ,/. frame · I/O mark in/out</span>
                <div className="ml-auto flex items-center gap-1">
                  <Button size="xs" variant="outline" onClick={() => setMarkIn(currentTime)}>
                    In {markIn != null && <span className="font-mono">{fmtTime(markIn, true)}</span>}
                  </Button>
                  <Button size="xs" variant="outline" onClick={() => setMarkOut(currentTime)}>
                    Out {markOut != null && <span className="font-mono">{fmtTime(markOut, true)}</span>}
                  </Button>
                  <Button size="xs" onClick={createCustom} disabled={markIn == null || markOut == null || Math.abs((markOut ?? 0) - (markIn ?? 0)) < 0.1} data-testid="add-custom-clip">
                    <Plus /> Add custom clip
                  </Button>
                  {(markIn != null || markOut != null) && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => {
                        setMarkIn(null);
                        setMarkOut(null);
                      }}
                      aria-label="Clear marks"
                    >
                      <X />
                    </Button>
                  )}
                </div>
              </div>
              {duration > 0 && (
                <OverviewTimeline
                  duration={duration}
                  peaks={v.waveform}
                  clips={clips}
                  skips={v.latest_analysis?.skip_segments ?? []}
                  currentTime={currentTime}
                  activeClipId={activeClipId}
                  onSeek={(t) => seek(t)}
                  onClipClick={(c) => playRanges([{ start: c.start, end: c.end, label: c.title, clipId: c.id }])}
                />
              )}
            </CardContent>
          </Card>

          <div id="editor-anchor" />
          {editing && draft && (
            <Card className="py-4">
              <CardContent>
                <ClipEditor
                  clip={editing}
                  duration={duration}
                  peaks={v.waveform}
                  sentences={sentences}
                  currentTime={currentTime}
                  draft={draft}
                  setDraft={setDraft}
                  onSeek={(t) => seek(t)}
                  onPlayRange={(s, e) => playRanges([{ start: s, end: e, label: editing.title, clipId: editing.id }])}
                  onSaved={(c) => {
                    replaceClip(c);
                    setDraft({ start: c.start, end: c.end });
                  }}
                  onSplit={(parts) => {
                    setClips((cs) => [...cs.filter((x) => x.id !== parts[0].id), ...parts]);
                    setEditingId(parts[0].id);
                    setDraft({ start: parts[0].start, end: parts[0].end });
                  }}
                  onClose={() => setEditingId(null)}
                />
              </CardContent>
            </Card>
          )}

          <Card className="py-4">
            <CardContent>
              <Tabs defaultValue="transcript">
                <TabsList>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger value="source">Source & permissions</TabsTrigger>
                </TabsList>
                <TabsContent value="transcript" className="mt-3">
                  {transcript ? (
                    <div className="h-[560px]">
                      <TranscriptPanel
                        videoId={v.id}
                        transcript={transcript}
                        currentTime={currentTime}
                        range={range}
                        onSeek={(t) => seek(t, true)}
                        onUpdated={setTranscript}
                        onSetStart={(s) => (draft ? setDraft({ start: s.start, end: Math.max(draft.end, s.start + 0.1) }) : setMarkIn(s.start))}
                        onSetEnd={(s) => (draft ? setDraft({ start: Math.min(draft.start, s.end - 0.1), end: s.end }) : setMarkOut(s.end))}
                      />
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        Re-transcribe with
                        <TranscribeModelPicker value={txModel} onChange={setTxModel} />
                        <Button size="xs" variant="outline" onClick={() => transcribe(true)} disabled={!!activeJob}>
                          <Mic /> Re-transcribe
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 py-6 text-center text-sm text-muted-foreground">
                      {activeJob?.type === "transcribe" ? (
                        <p>Transcribing with Faster-Whisper… the transcript appears here when finished.</p>
                      ) : !v.has_audio && playable ? (
                        <p>This video has no audio track, so it cannot be transcribed.</p>
                      ) : (
                        <>
                          <p>No transcript yet.</p>
                          <div className="flex items-center justify-center gap-2">
                            <TranscribeModelPicker value={txModel} onChange={setTxModel} />
                            <Button onClick={() => transcribe(false)} disabled={!playable || !!activeJob} data-testid="transcribe">
                              <Mic /> Transcribe
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="source" className="mt-3">
                  <SourcePanel video={v} onSaved={video.reload} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* ---------------- right: clips + analysis ---------------- */}
        <div className="space-y-4 xl:col-span-5">
          <Card className="py-4">
            <CardContent>
              <Tabs defaultValue="clips">
                <TabsList className="w-full">
                  <TabsTrigger value="clips">Clips ({clips.length})</TabsTrigger>
                  <TabsTrigger value="analysis">AI analysis</TabsTrigger>
                </TabsList>
                <TabsContent value="clips" className="mt-3 space-y-3">
                  {selected.length > 0 && (
                    <div className="space-y-2 rounded-lg border border-primary/40 bg-primary/5 p-3" data-testid="selection-tray">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        Selected for export ({selected.length}) · {fmtTime(selected.reduce((a, c) => a + c.duration, 0))}
                      </div>
                      <div className="space-y-1">
                        {selected.map((c, i) => (
                          <div key={c.id} className="flex items-center gap-1.5 text-xs">
                            <span className="w-4 text-muted-foreground">{i + 1}.</span>
                            <button type="button" className="flex-1 truncate text-left hover:underline" onClick={() => playRanges([{ start: c.start, end: c.end, label: c.title, clipId: c.id }])}>
                              {c.title}
                            </button>
                            <span className="font-mono text-muted-foreground tabular-nums">{fmtTime(c.duration)}</span>
                            <Button size="icon-sm" variant="ghost" className="size-6" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                              <ArrowUp />
                            </Button>
                            <Button size="icon-sm" variant="ghost" className="size-6" onClick={() => move(i, 1)} disabled={i === selected.length - 1} aria-label="Move down">
                              <ArrowDown />
                            </Button>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Button size="xs" variant="secondary" onClick={() => playRanges(selected.map((c) => ({ start: c.start, end: c.end, label: c.title, clipId: c.id })))} data-testid="preview-selection">
                          <Play /> Preview selection
                        </Button>
                        <Button size="xs" variant="secondary" onClick={merge} disabled={selected.length < 2}>
                          <Combine /> Merge into one clip
                        </Button>
                        <Button size="xs" onClick={() => openExport(selected, "individual")} data-testid="export-selected">
                          <Download /> Export each
                        </Button>
                        <Button size="xs" onClick={() => openExport(selected, "combined")} disabled={selected.length < 2} data-testid="export-combined">
                          <ListVideo /> Export combined
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    Sort
                    <Select value={sortBy} onValueChange={(x) => setSortBy(x as "score" | "time")}>
                      <SelectTrigger className="h-7 w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="score">By importance</SelectItem>
                        <SelectItem value="time">By time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {clips.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {v.has_transcript ? "No clips yet. Run an analysis in the AI analysis tab, or mark In/Out on the player to add a custom clip." : "Clips appear here after transcription and analysis."}
                    </p>
                  )}
                  <div className="scroll-thin max-h-[1100px] space-y-2 overflow-y-auto pr-1">
                    {listed.map((c) => (
                      <ClipCard
                        key={c.id}
                        clip={c}
                        active={c.id === activeClipId}
                        onToggle={(s) => toggleSelected(c, s)}
                        onPreview={() => playRanges([{ start: c.start, end: c.end, label: c.title, clipId: c.id }])}
                        onEdit={() => openEditor(c)}
                        onExport={() => openExport([c], "individual")}
                        onDelete={() => deleteClip(c)}
                      />
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="analysis" className="mt-3">
                  <AnalysisPanel
                    key={v.latest_analysis?.id ?? 0}
                    videoId={v.id}
                    analysis={v.latest_analysis}
                    activeJob={activeJob}
                    hasTranscript={v.has_transcript}
                    onStarted={video.reload}
                    onSeek={(t) => seek(t, true)}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} video={v} clips={exportClips} defaultKind={exportKind} />
    </div>
  );
}

function TranscribeModelPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-7 w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="default">Model from Settings</SelectItem>
        {["large-v3", "large-v3-turbo", "medium", "small", "base", "tiny"].map((m) => (
          <SelectItem key={m} value={m}>
            {m}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
