"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, FileArchive, Film, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { JobProgress } from "@/components/app/status";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api, exportFileUrl, exportZipUrl, PERMISSION_LABELS, type Clip, type ExportRecord, type SettingsResponse, type VideoDetail } from "@/lib/api";
import { fmtBytes, fmtTime } from "@/lib/utils";

export function ExportDialog({
  open,
  onOpenChange,
  video,
  clips,
  defaultKind,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  video: VideoDetail;
  clips: Clip[];
  defaultKind: "individual" | "combined";
}) {
  const [kind, setKind] = useState(defaultKind);
  const [settings, setSettings] = useState<SettingsResponse["settings"] | null>(null);
  const [preset, setPreset] = useState<"youtube_1080p" | "original">("youtube_1080p");
  const [subs, setSubs] = useState(false);
  const [norm, setNorm] = useState(false);
  const [useLogo, setUseLogo] = useState(true);
  const [useIntro, setUseIntro] = useState(true);
  const [useOutro, setUseOutro] = useState(true);
  const [approved, setApproved] = useState(false);
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<ExportRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    setKind(defaultKind);
    setApproved(false);
    setAck(false);
    setRecord(null);
    api<SettingsResponse>("/api/settings")
      .then((d) => {
        setSettings(d.settings);
        setPreset(d.settings.export_preset);
        setSubs(d.settings.burn_subtitles);
        setNorm(d.settings.normalize_audio);
      })
      .catch((e) => toast.error((e as Error).message));
  }, [open, defaultKind]);

  // Poll the export until it finishes.
  useEffect(() => {
    if (!record || ["completed", "failed", "cancelled"].includes(record.status)) return;
    const t = setInterval(async () => {
      try {
        setRecord(await api<ExportRecord>(`/api/exports/${record.id}`));
      } catch {
        /* keep polling */
      }
    }, 1200);
    return () => clearInterval(t);
  }, [record]);

  const total = clips.reduce((a, c) => a + c.duration, 0);
  const start = async () => {
    setBusy(true);
    try {
      const r = await api<ExportRecord>("/api/exports", {
        method: "POST",
        json: {
          video_id: video.id,
          clip_ids: clips.map((c) => c.id),
          kind,
          approved,
          permission_acknowledged: ack,
          options: { preset, burn_subtitles: subs, normalize_audio: norm, use_logo: useLogo, use_intro: useIntro, use_outro: useOutro },
        },
      });
      setRecord(r);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const mp4s = record?.files.filter((f) => f.kind === "video") ?? [];
  const others = record?.files.filter((f) => f.kind !== "video") ?? [];
  const permissionRisk = video.permission_status === "not_permitted" || video.permission_status === "unknown";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl overflow-hidden [&>*]:min-w-0">
        <DialogHeader>
          <DialogTitle>Export {clips.length} clip{clips.length === 1 ? "" : "s"}</DialogTitle>
          <DialogDescription className="break-words">
            Total {fmtTime(total)} from “{video.title}”. Nothing is published — files are written to your computer.
          </DialogDescription>
        </DialogHeader>

        {!record && (
          <div className="space-y-4">
            <div className="scroll-thin max-h-32 space-y-1 overflow-y-auto rounded-md border p-2 text-xs">
              {clips.map((c, i) => (
                <div key={c.id} className="flex gap-2">
                  <span className="text-muted-foreground">{i + 1}.</span>
                  <span className="flex-1 truncate">{c.title}</span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {fmtTime(c.start, true)}–{fmtTime(c.end, true)}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Output</Label>
                <Select value={kind} onValueChange={(v) => setKind(v as "individual" | "combined")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="individual">One package per clip</SelectItem>
                    <SelectItem value="combined" disabled={clips.length < 2}>
                      One combined video, in this order
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Quality</Label>
                <Select value={preset} onValueChange={(v) => setPreset(v as "youtube_1080p" | "original")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube_1080p">YouTube 1080p · 30 fps · H.264/AAC</SelectItem>
                    <SelectItem value="original">Original resolution & frame rate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <label className="flex items-center justify-between gap-2 text-sm">
                Burn in Kreyòl subtitles <Switch checked={subs} onCheckedChange={setSubs} />
              </label>
              <label className="flex items-center justify-between gap-2 text-sm">
                Normalize loudness <Switch checked={norm} onCheckedChange={setNorm} />
              </label>
              {settings?.logo_path && (
                <label className="flex items-center justify-between gap-2 text-sm">
                  Add channel logo <Switch checked={useLogo} onCheckedChange={setUseLogo} />
                </label>
              )}
              {settings?.intro_video_path && (
                <label className="flex items-center justify-between gap-2 text-sm">
                  Add intro video <Switch checked={useIntro} onCheckedChange={setUseIntro} />
                </label>
              )}
              {settings?.outro_video_path && (
                <label className="flex items-center justify-between gap-2 text-sm">
                  Add outro video <Switch checked={useOutro} onCheckedChange={setUseOutro} />
                </label>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Footage is never stretched or cropped: other aspect ratios are padded. Source watermarks are kept. Each package contains the MP4, a thumbnail, transcript, SRT, metadata JSON, YouTube title, Kreyòl intro and credits.
            </p>

            <div className="space-y-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
              <p className="flex items-start gap-2 font-medium text-warning">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" /> Source & permission: {PERMISSION_LABELS[video.permission_status]}
              </p>
              <p className="text-xs text-muted-foreground">
                Source: {video.source_attribution || video.uploader || video.source_url || video.original_filename || "unknown"}. Extracting footage does not give you the right to republish it. Make sure you own it, have permission, or that your use is
                covered by fair use / news-reporting exceptions in your jurisdiction.
              </p>
              {permissionRisk && <p className="text-xs text-warning">The permission status for this source is “{PERMISSION_LABELS[video.permission_status]}”. You can update it in the Source panel.</p>}
              <label className="flex items-start gap-2 text-xs">
                <Checkbox checked={approved} onCheckedChange={(v) => setApproved(v === true)} data-testid="approve-export" />I reviewed these clips (timing, context, wording and verification labels) and approve them for export.
              </label>
              <label className="flex items-start gap-2 text-xs">
                <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} data-testid="ack-permission" />I understand that exporting does not grant permission to republish this footage.
              </label>
            </div>
          </div>
        )}

        {record && (
          <div className="space-y-3">
            {record.job && <JobProgress job={record.job} onChange={async () => setRecord(await api<ExportRecord>(`/api/exports/${record.id}`))} />}
            {record.status === "completed" && (
              <>
                <p className="flex items-center gap-2 text-sm text-success">
                  <CheckCircle2 className="size-4 shrink-0" /> <span className="min-w-0 break-all">Export finished · {record.output_dir}</span>
                </p>
                <div className="scroll-thin max-h-72 space-y-1 overflow-y-auto">
                  {mp4s.map((f) => (
                    <div key={f.relpath} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                      <Film className="size-4 text-primary" />
                      <a href={exportFileUrl(record.id, f.relpath)} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate hover:underline">
                        {f.relpath}
                      </a>
                      <span className="text-xs text-muted-foreground">{fmtBytes(f.size)}</span>
                      <Button size="xs" variant="secondary" asChild>
                        <a href={exportFileUrl(record.id, f.relpath, true)} data-testid="download-mp4">
                          <Download /> MP4
                        </a>
                      </Button>
                    </div>
                  ))}
                  {others.length > 0 && (
                    <details className="rounded-md border p-2 text-xs">
                      <summary className="cursor-pointer text-muted-foreground">{others.length} more files (thumbnails, transcripts, SRT, metadata, titles, credits)</summary>
                      <div className="mt-1 space-y-0.5">
                        {others.map((f) => (
                          <a key={f.relpath} href={exportFileUrl(record.id, f.relpath, true)} className="block truncate hover:underline">
                            {f.relpath} <span className="text-muted-foreground">({fmtBytes(f.size)})</span>
                          </a>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          {!record ? (
            <Button onClick={start} disabled={!approved || !ack || busy || clips.length === 0} data-testid="start-export">
              {busy && <Loader2 className="animate-spin" />} Approve & export
            </Button>
          ) : record.status === "completed" ? (
            <Button asChild>
              <a href={exportZipUrl(record.id)}>
                <FileArchive /> Download all (ZIP)
              </a>
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Close (export continues in the background)
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
