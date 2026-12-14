"use client";

import * as React from "react";
import { Camera, Check, Pencil, X } from "lucide-react";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, storage } from "@/lib/firebase";
import { db } from "@/hooks/useDB";
import { uploadFile } from "@/hooks/useStorage";
import { useUser } from "@/context/usercontext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type PartUser = { uid: string; displayName?: string | null; email?: string | null; photoURL?: string | null };

export interface ProfileCardProps {
  /** Pass a user to show someone specific (preview, SSR); otherwise useUser() is used. */
  user?: PartUser | null;
  /** Save the edit yourself. Defaults to updateProfile + a merge into users/<uid>. */
  onSave?: (patch: { displayName: string; photoURL: string }) => Promise<void> | void;
  /** Upload a new avatar and return its URL. Defaults to uploadFile into Firebase Storage. */
  upload?: (file: File) => Promise<string>;
  /** Storage path for the avatar when using the default upload. */
  uploadPath?: (uid: string, file: File) => string;
  onSaved?: (patch: { displayName: string; photoURL: string }) => void;
  className?: string;
}

const initials = (name?: string | null, email?: string | null) =>
  (name || email || "?").trim().slice(0, 2).toUpperCase();

/** The ForgeStack way: keep Firebase Auth and the users/<uid> doc in step. */
export async function saveProfile(patch: { displayName: string; photoURL: string }, user: PartUser) {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: patch.displayName, photoURL: patch.photoURL });
  await setDoc(
    doc(db, `users/${user.uid}`),
    { uid: user.uid, email: user.email ?? null, ...patch },
    { merge: true },
  );
}

/** Profile card with an avatar you can change and a name you can edit inline. */
export function ProfileCard({
  user,
  onSave,
  upload,
  uploadPath = (uid, file) => `users/${uid}/avatar-${Date.now()}-${file.name}`,
  onSaved,
  className,
}: ProfileCardProps) {
  const context = useUser();
  const current = user !== undefined ? user : context.user;
  const { setUser } = context;

  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(current?.displayName ?? "");
  const [photoURL, setPhotoURL] = React.useState(current?.photoURL ?? "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  const start = () => {
    setError(null);
    setDone(false);
    setEditing(true);
  };

  const cancel = () => {
    setName(current?.displayName ?? "");
    setPhotoURL(current?.photoURL ?? "");
    setEditing(false);
  };

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !current) return;
    setBusy(true);
    setError(null);
    try {
      const url = upload
        ? await upload(file)
        : await (async () => {
            const result = await uploadFile(storage, uploadPath(current.uid, file), file);
            if (!result.success || !result.data) throw result.error ?? new Error("Upload failed");
            return result.data;
          })();
      setPhotoURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't upload that photo.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!current) return;
    const patch = { displayName: name.trim(), photoURL };
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      if (onSave) await onSave(patch);
      else await saveProfile(patch, current);
      setUser({
        uid: current.uid,
        email: current.email ?? null,
        displayName: patch.displayName,
        photoURL: patch.photoURL,
      });
      setEditing(false);
      setDone(true);
      onSaved?.(patch);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save your profile.");
    } finally {
      setBusy(false);
    }
  };

  if (!current) {
    return (
      <div className={cn("rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground", className)}>
        Sign in to see your profile.
      </div>
    );
  }

  return (
    <section className={cn("w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="relative h-20 bg-linear-135 from-flame via-ember to-gold">
        <span className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_120%,white_0,transparent_45%),radial-gradient(circle_at_85%_-20%,white_0,transparent_45%)]" />
      </div>
      <div className="px-5 pb-5">
        <div className="-mt-10 flex items-end justify-between gap-3">
          <Avatar className="size-20 border-4 border-card shadow-sm">
            <AvatarImage src={photoURL || current.photoURL || undefined} alt={name || "Profile"} />
            <AvatarFallback className="bg-linear-135 from-flame via-ember to-gold text-xl font-bold text-white">
              {initials(name || current.displayName, current.email)}
            </AvatarFallback>
          </Avatar>
          {!editing && (
            <Button variant="outline" size="sm" onClick={start} className="mb-1 rounded-lg">
              <Pencil className="size-3.5" /> Edit profile
            </Button>
          )}
        </div>

        {editing ? (
          <form onSubmit={save} className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Display name</Label>
              <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="h-9 rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-photo">Photo</Label>
              <div className="flex items-center gap-2">
                <Input id="profile-photo" type="file" accept="image/*" onChange={pick} disabled={busy} className="h-9 rounded-lg" />
                <Label
                  htmlFor="profile-photo"
                  className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground"
                >
                  <Camera className="size-4" />
                  <span className="sr-only">Choose a photo</span>
                </Label>
              </div>
              {photoURL && <p className="truncate text-[11px] text-muted-foreground">{photoURL}</p>}
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="submit" size="sm" disabled={busy || !name.trim()} className="rounded-lg">
                <Check className="size-3.5" /> {busy ? "Saving…" : "Save"}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={cancel} disabled={busy} className="rounded-lg">
                <X className="size-3.5" /> Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-3">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">{current.displayName || "Your name"}</h2>
            <p className="text-sm text-muted-foreground">{current.email}</p>
            {done && (
              <p role="status" className="mt-3 flex items-center gap-1.5 text-xs text-ember">
                <Check className="size-3.5" /> Profile updated.
              </p>
            )}
          </div>
        )}

        {error && <p role="alert" className="mt-3 text-xs text-flame">{error}</p>}
      </div>
    </section>
  );
}
