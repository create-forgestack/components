"use client";

import * as React from "react";
import { Check, Upload, X } from "lucide-react";
// lib/firebase first: older templates set up Storage as soon as useStorage loads.
import { storage } from "@/lib/firebase";
import { uploadFile } from "@/hooks/useStorage";
import useImageKit from "@/hooks/useImageKit";
import { cn } from "@/lib/utils";

export type UploadFn = (file: File, path: string, onProgress: (percent: number) => void) => Promise<string>;

type Result<T> = { success: boolean; data?: T | null; error?: unknown };
// create-forgestack 2.3+ reports progress through a 4th argument; older templates ignore it.
const upload4 = uploadFile as (
  s: typeof storage,
  path: string,
  file: File,
  onProgress?: (percent: number) => void,
) => Promise<Result<string>>;

/** The ForgeStack way: the template's `uploadFile` into Firebase Storage. Resolves to the download URL. */
export const firebaseUpload: UploadFn = async (file, path, onProgress) => {
  const res = await upload4(storage, path, file, onProgress);
  if (!res.success || !res.data) throw res.error ?? new Error("Upload failed");
  return res.data;
};

const STORAGE_MESSAGES: Record<string, string> = {
  "storage/unauthorized": "You don't have permission to upload here. Check your Storage rules.",
  "storage/unauthenticated": "Sign in to upload files.",
  "storage/quota-exceeded": "Storage is full. Free up space or upgrade the Firebase plan.",
  "storage/retry-limit-exceeded": "Couldn't reach storage. Check your connection and try again.",
  "storage/canceled": "Upload cancelled.",
};

/**
 * Turns an upload error into a sentence a person can act on. Messages from your own server
 * (create-forgestack's /api/upload) are already written for people, so they are shown as they are.
 */
export function uploadErrorMessage(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code && STORAGE_MESSAGES[code]) return STORAGE_MESSAGES[code];
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  // Templates before 2.4 put the raw HTTP status in the message.
  const status = /^(?:Server upload failed|Error uploading image): (\d{3})/.exec(message)?.[1];
  if (status === "413") return "That file is too big for the server.";
  if (status === "401" || status === "403") return "Sign in to upload files.";
  if (status) return "The upload didn't go through. Try again.";
  return message || "The upload didn't go through. Try again.";
}

type Item = { id: string; file: File; progress: number | null; status: "uploading" | "done" | "error"; url?: string; error?: string };

export interface UploadDropzoneProps {
  /** Same as the input's accept, like "image/*" or ".pdf,.csv". */
  accept?: string;
  multiple?: boolean;
  /** Files larger than this are refused before upload. 4 MB matches the template's /api/upload limit. */
  maxSizeMB?: number;
  /** Where each file goes in the bucket. Defaults to `uploads/<time>-<name>`. */
  path?: (file: File) => string;
  /** Where files go: Firebase Storage or ImageKit, both through the template's hooks. */
  provider?: "firebase" | "imagekit";
  /** Swap in your own upload, or a mock. Wins over `provider`. */
  upload?: UploadFn;
  onUploaded?: (url: string, file: File) => void;
  hint?: React.ReactNode;
  className?: string;
}

function size(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export function UploadDropzone({
  accept,
  multiple = true,
  maxSizeMB = 4,
  path = (f) => `uploads/${Date.now()}-${f.name.replace(/[^\w.-]+/g, "-")}`,
  provider = "firebase",
  upload: uploadProp,
  onUploaded,
  hint,
  className,
}: UploadDropzoneProps) {
  const { sendData } = useImageKit();
  const imagekitUpload: UploadFn = async (file) => {
    const res = (await sendData(file)) as Result<{ url?: string; data?: { url?: string } }>;
    const url = res.data?.url ?? res.data?.data?.url;
    if (!res.success || !url) throw res.error ?? new Error("Upload failed");
    return url;
  };
  const upload = uploadProp ?? (provider === "imagekit" ? imagekitUpload : firebaseUpload);
  const [items, setItems] = React.useState<Item[]>([]);
  const [over, setOver] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);

  const patch = (id: string, p: Partial<Item>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...p } : it)));

  function add(files: FileList | File[]) {
    const list = Array.from(files).slice(0, multiple ? undefined : 1);
    for (const file of list) {
      const id = `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`;
      if (file.size > maxSizeMB * 1024 ** 2) {
        setItems((l) => [...l, { id, file, progress: 0, status: "error", error: `Over the ${maxSizeMB} MB limit` }]);
        continue;
      }
      setItems((l) => [...l, { id, file, progress: null, status: "uploading" }]);
      upload(file, path(file), (p) => patch(id, { progress: p }))
        .then((url) => {
          patch(id, { status: "done", progress: 100, url });
          onUploaded?.(url, file);
        })
        .catch((e) => patch(id, { status: "error", error: uploadErrorMessage(e) }));
    }
  }

  return (
    <div data-slot="upload-dropzone" className={cn("w-full", className)}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length) add(e.dataTransfer.files);
        }}
        className={cn(
          "group relative flex w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-[1.5px] border-dashed border-border bg-background px-6 py-10 text-center transition",
          "hover:border-ember/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ember/25",
          over && "border-ember bg-ember/5",
        )}
      >
        <span
          className={cn(
            "grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground transition",
            "group-hover:bg-linear-100 group-hover:from-flame group-hover:via-ember group-hover:to-gold group-hover:text-white",
            over && "scale-110 bg-linear-100 from-flame via-ember to-gold text-white",
          )}
        >
          <Upload className="size-5" />
        </span>
        <span className="text-sm font-medium text-foreground">
          {over ? "Drop to upload" : (
            <>
              Drag files here or <span className="text-ember underline decoration-ember/40 underline-offset-4">browse</span>
            </>
          )}
        </span>
        <span className="text-xs text-muted-foreground">{hint ?? `Up to ${maxSizeMB} MB each`}</span>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          if (e.target.files) add(e.target.files);
          e.target.value = "";
        }}
      />

      {items.length > 0 && (
        <ul className="mt-3 grid gap-2" aria-live="polite">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium text-foreground">{it.file.name}</span>
                  <span
                    className={cn(
                      "shrink-0 text-xs tabular-nums",
                      it.status === "error" ? "text-flame" : "text-muted-foreground",
                    )}
                  >
                    {it.status === "error" ? "Failed" : it.status === "done" ? size(it.file.size) : it.progress === null ? "Uploading…" : `${Math.round(it.progress)}%`}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-300",
                      it.status === "error" ? "bg-flame" : "bg-linear-to-r from-flame via-ember to-gold",
                      it.status === "uploading" && it.progress === null && "w-1/3 animate-pulse",
                    )}
                    style={it.status === "uploading" && it.progress === null ? undefined : { width: `${it.status === "error" ? 100 : it.progress}%` }}
                  />
                </div>
                {it.status === "error" && (
                  <p role="alert" className="mt-1.5 text-xs text-flame dark:text-[#ff8a92]">
                    {it.error}
                  </p>
                )}
              </div>
              {it.status === "done" ? (
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <Check className="size-3.5" />
                  <span className="sr-only">Uploaded</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setItems((l) => l.filter((x) => x.id !== it.id))}
                  aria-label={`Remove ${it.file.name} from the list`}
                  className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
