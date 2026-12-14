"use client";
import { AlertTriangle, Download, Pencil, Play, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CATEGORY_LABELS, clipThumbUrl, VERIFICATION_LABELS, type Clip } from "@/lib/api";
import { cn, fmtTime } from "@/lib/utils";

const ORIGIN_LABEL: Record<string, string> = { ai: "AI", heuristic: "Heuristic", manual: "Manual", split: "Split", merge: "Merged" };

export function scoreColor(score: number) {
  if (score >= 80) return "text-haiti-red";
  if (score >= 60) return "text-warning";
  return "text-muted-foreground";
}

export function ClipCard({
  clip,
  active,
  onToggle,
  onPreview,
  onEdit,
  onExport,
  onDelete,
}: {
  clip: Clip;
  active: boolean;
  onToggle: (v: boolean) => void;
  onPreview: () => void;
  onEdit: () => void;
  onExport: () => void;
  onDelete: () => void;
}) {
  const v = VERIFICATION_LABELS[clip.verification_status] ?? { label: clip.verification_status, variant: "secondary" as const };
  return (
    <div
      data-testid="clip-card"
      className={cn("group flex gap-3 rounded-lg border bg-card p-2.5 transition-colors", active ? "border-haiti-red/70 ring-1 ring-haiti-red/40" : clip.selected ? "border-primary/60" : "hover:border-border/80")}
    >
      <div className="flex flex-col items-center gap-2 pt-1">
        <Checkbox checked={clip.selected} onCheckedChange={(c) => onToggle(c === true)} aria-label="Select clip for export" />
      </div>
      <button type="button" onClick={onPreview} className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-md bg-muted" title="Preview clip">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={clipThumbUrl(clip)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1 text-[10px] tabular-nums">{fmtTime(clip.duration)}</span>
        <span className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          <Play className="size-6" />
        </span>
      </button>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start gap-2">
          <h3 className="line-clamp-2 flex-1 text-sm leading-snug font-medium">{clip.title}</h3>
          <div className={cn("text-right text-lg leading-none font-semibold tabular-nums", scoreColor(clip.importance))} title="Importance score (0–100)">
            {clip.importance}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="font-mono tabular-nums">
            {fmtTime(clip.start)} – {fmtTime(clip.end)}
          </span>
          <Badge variant="secondary">{CATEGORY_LABELS[clip.category] ?? clip.category}</Badge>
          <Badge variant={v.variant}>{v.label}</Badge>
          <Badge variant="outline">{ORIGIN_LABEL[clip.origin] ?? clip.origin}</Badge>
          {clip.speakers.length > 0 && <span>{clip.speakers.join(", ")}</span>}
        </div>
        {clip.summary_ht && <p className="line-clamp-2 text-xs text-muted-foreground">{clip.summary_ht}</p>}
        {clip.context_warning && (
          <p className="flex gap-1 text-[11px] text-warning">
            <AlertTriangle className="mt-px size-3 shrink-0" /> {clip.context_warning}
          </p>
        )}
        <div className="flex gap-1 pt-0.5">
          <Button size="xs" variant="secondary" onClick={onPreview}>
            <Play /> Preview
          </Button>
          <Button size="xs" variant="secondary" onClick={onEdit}>
            <Pencil /> Edit
          </Button>
          <Button size="xs" variant="secondary" onClick={onExport}>
            <Download /> Export
          </Button>
          <Button size="xs" variant="ghost" className="ml-auto text-muted-foreground" onClick={onDelete} aria-label="Delete clip">
            <Trash2 />
          </Button>
        </div>
      </div>
    </div>
  );
}
