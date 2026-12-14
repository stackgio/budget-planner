"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Clip, Sentence, SkipSegment } from "@/lib/api";
import { SKIP_LABELS } from "@/lib/api";
import { cn, fmtTime } from "@/lib/utils";

/** Draws waveform peaks for [from, to] seconds into a canvas, resizing with its container. */
function Waveform({ peaks, duration, from, to, className }: { peaks: number[] | null; duration: number; from: number; to: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useCallback(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = Math.max(1, Math.round(w * dpr));
    c.height = Math.max(1, Math.round(h * dpr));
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    if (!peaks?.length || duration <= 0) {
      ctx.fillStyle = "rgba(148,163,184,0.25)";
      ctx.fillRect(0, h / 2 - 0.5, w, 1);
      return;
    }
    const n = peaks.length;
    const span = Math.max(0.001, to - from);
    const barW = 2;
    const gap = 1;
    ctx.fillStyle = "rgba(148,163,184,0.55)";
    for (let x = 0; x < w; x += barW + gap) {
      const t0 = from + (x / w) * span;
      const t1 = from + ((x + barW + gap) / w) * span;
      const i0 = Math.max(0, Math.floor((t0 / duration) * n));
      const i1 = Math.min(n, Math.max(i0 + 1, Math.ceil((t1 / duration) * n)));
      let v = 0;
      for (let i = i0; i < i1; i++) v = Math.max(v, peaks[i] ?? 0);
      const bh = Math.max(1, v * (h - 4));
      ctx.fillRect(x, (h - bh) / 2, barW, bh);
    }
  }, [peaks, duration, from, to]);

  useEffect(() => {
    draw();
    const c = ref.current;
    if (!c) return;
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    return () => ro.disconnect();
  }, [draw]);
  return <canvas ref={ref} className={cn("absolute inset-0 h-full w-full", className)} />;
}

const pct = (t: number, from: number, span: number) => `${((t - from) / span) * 100}%`;

/** Full-length overview: waveform, recommended clip ranges, skip suggestions, playhead. Click to seek. */
export function OverviewTimeline({
  duration,
  peaks,
  clips,
  skips,
  currentTime,
  activeClipId,
  onSeek,
  onClipClick,
}: {
  duration: number;
  peaks: number[] | null;
  clips: Clip[];
  skips: SkipSegment[];
  currentTime: number;
  activeClipId: number | null;
  onSeek: (t: number) => void;
  onClipClick: (c: Clip) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const tAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.min(duration, Math.max(0, ((clientX - r.left) / r.width) * duration));
  };
  const ticks = duration > 0 ? tickMarks(0, duration, 8) : [];
  return (
    <div className="space-y-1 select-none">
      <div
        ref={ref}
        data-testid="overview-timeline"
        className="relative h-20 cursor-pointer overflow-hidden rounded-md border bg-background/60"
        onClick={(e) => onSeek(tAt(e.clientX))}
        onMouseMove={(e) => setHover(tAt(e.clientX))}
        onMouseLeave={() => setHover(null)}
      >
        <Waveform peaks={peaks} duration={duration} from={0} to={duration} />
        {skips.map((s, i) => (
          <div
            key={`s${i}`}
            title={`Skip suggestion: ${SKIP_LABELS[s.kind] ?? s.kind} — ${s.reason}`}
            className="absolute bottom-0 h-2 bg-warning/70"
            style={{ left: pct(s.start, 0, duration), width: pct(s.end, s.start, duration) }}
          />
        ))}
        {clips.map((c) => (
          <button
            key={c.id}
            type="button"
            title={`${c.title} (${fmtTime(c.start)}–${fmtTime(c.end)})`}
            onClick={(e) => {
              e.stopPropagation();
              onClipClick(c);
            }}
            className={cn(
              "absolute top-1 h-[calc(100%-14px)] rounded-sm border transition-colors",
              c.id === activeClipId ? "border-haiti-red bg-haiti-red/30" : c.selected ? "border-primary bg-primary/30" : "border-primary/50 bg-primary/15 hover:bg-primary/25",
            )}
            style={{ left: pct(c.start, 0, duration), width: `max(3px, ${pct(c.end, c.start, duration)})` }}
          />
        ))}
        <div className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: pct(currentTime, 0, duration) }} />
        {hover != null && (
          <div className="pointer-events-none absolute top-0 -translate-x-1/2 rounded bg-black/80 px-1 text-[10px] tabular-nums" style={{ left: pct(hover, 0, duration) }}>
            {fmtTime(hover)}
          </div>
        )}
      </div>
      <div className="relative h-4 text-[10px] text-muted-foreground tabular-nums">
        {ticks.map((t) => (
          <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t, 0, duration) }}>
            {fmtTime(t)}
          </span>
        ))}
      </div>
    </div>
  );
}

function tickMarks(from: number, to: number, count: number): number[] {
  const span = to - from;
  const steps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200];
  const step = steps.find((s) => span / s <= count) ?? 7200;
  const out: number[] = [];
  for (let t = Math.ceil(from / step) * step; t <= to - step * 0.3; t += step) if (t > from + step * 0.3) out.push(t);
  return out;
}

/**
 * Zoomed editor around one clip: drag the start/end handles (or the whole range),
 * sentence boundaries are drawn as ticks and handles snap to them unless Alt is held.
 */
export function RangeEditor({
  duration,
  peaks,
  start,
  end,
  sentences,
  currentTime,
  onChange,
  onSeek,
}: {
  duration: number;
  peaks: number[] | null;
  start: number;
  end: number;
  sentences: Sentence[];
  currentTime: number;
  onChange: (start: number, end: number) => void;
  onSeek: (t: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const len = Math.max(0.5, end - start);
  // Window is fixed while dragging so the handles don't run away from the cursor.
  const [win, setWin] = useState(() => computeWindow(start, end, duration));
  const dragging = useRef<null | { kind: "start" | "end" | "move"; t0: number; s0: number; e0: number }>(null);
  useEffect(() => {
    if (!dragging.current && (start < win.from || end > win.to || len < (win.to - win.from) * 0.15)) setWin(computeWindow(start, end, duration));
  }, [start, end, duration, win.from, win.to, len]);

  const span = win.to - win.from;
  const tAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    return win.from + ((clientX - r.left) / r.width) * span;
  };
  const boundaries = sentences.filter((s) => s.end >= win.from && s.start <= win.to);
  const snap = (t: number, alt: boolean) => {
    if (alt) return t;
    const px = span / (ref.current?.clientWidth || 800);
    let best = t;
    let bestD = 8 * px;
    for (const s of boundaries) {
      for (const b of [s.start, s.end]) {
        const d = Math.abs(b - t);
        if (d < bestD) {
          bestD = d;
          best = b;
        }
      }
    }
    return best;
  };

  const onPointerDown = (kind: "start" | "end" | "move") => (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = { kind, t0: tAt(e.clientX), s0: start, e0: end };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d) return;
    const t = tAt(e.clientX);
    const clampT = (x: number) => Math.min(duration, Math.max(0, x));
    if (d.kind === "start") onChange(Math.min(clampT(snap(t, e.altKey)), end - 0.1), end);
    else if (d.kind === "end") onChange(start, Math.max(clampT(snap(t, e.altKey)), start + 0.1));
    else {
      const delta = t - d.t0;
      const len0 = d.e0 - d.s0;
      const s = Math.min(Math.max(0, d.s0 + delta), duration - len0);
      onChange(s, s + len0);
    }
  };
  const onPointerUp = () => {
    dragging.current = null;
  };

  return (
    <div className="space-y-1 select-none">
      <div
        ref={ref}
        data-testid="range-editor"
        className="relative h-24 cursor-crosshair overflow-hidden rounded-md border bg-background/60 touch-none"
        onClick={(e) => !dragging.current && onSeek(Math.min(duration, Math.max(0, tAt(e.clientX))))}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <Waveform peaks={peaks} duration={duration} from={win.from} to={win.to} />
        {boundaries.map((s) => (
          <div key={s.id} className="pointer-events-none absolute top-0 h-2 w-px bg-muted-foreground/60" style={{ left: pct(s.start, win.from, span) }} title={`S${s.id}`} />
        ))}
        <div className="absolute inset-y-0 bg-black/45" style={{ left: 0, width: pct(start, win.from, span) }} />
        <div className="absolute inset-y-0 right-0 bg-black/45" style={{ left: pct(end, win.from, span) }} />
        <div
          className="absolute inset-y-0 cursor-grab border-y-2 border-haiti-red/80 bg-haiti-red/10 active:cursor-grabbing"
          style={{ left: pct(start, win.from, span), width: pct(end, start, span) }}
          onPointerDown={onPointerDown("move")}
          onClick={(e) => e.stopPropagation()}
          title="Drag to move the whole clip"
        />
        {(["start", "end"] as const).map((k) => (
          <div
            key={k}
            role="slider"
            aria-label={k === "start" ? "Clip start" : "Clip end"}
            aria-valuenow={k === "start" ? start : end}
            data-testid={`handle-${k}`}
            className="absolute inset-y-0 z-10 w-3 -translate-x-1/2 cursor-ew-resize"
            style={{ left: pct(k === "start" ? start : end, win.from, span) }}
            onPointerDown={onPointerDown(k)}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto h-full w-1.5 rounded bg-haiti-red shadow" />
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 z-20 w-px bg-white" style={{ left: pct(currentTime, win.from, span) }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
        <span>{fmtTime(win.from, true)}</span>
        <span>Drag handles to adjust · snaps to sentence boundaries (hold Alt for free movement) · click to seek</span>
        <span>{fmtTime(win.to, true)}</span>
      </div>
    </div>
  );
}

function computeWindow(start: number, end: number, duration: number) {
  const len = Math.max(1, end - start);
  const pad = Math.max(8, len * 0.35);
  return { from: Math.max(0, start - pad), to: Math.min(duration, end + pad) };
}
