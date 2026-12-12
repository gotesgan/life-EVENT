'use client';

import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

import { Button } from '@/components/shadcn/button';
import { Input } from '@/components/shadcn/input';
import { Label } from '@/components/shadcn/label';
import { Progress } from '@/components/shadcn/progress';
import { Switch } from '@/components/shadcn/switch';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

interface UploadTicket {
  mediaId: string;
  uploadUrl: string;
  method: 'PUT';
  requiredHeaders: Record<string, string>;
}

interface UploadedImage {
  id: string;
  name: string;
}

function uploadBytes(url: string, method: 'PUT', file: File, headers: Record<string, string>) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    Object.entries(headers).forEach(([key, value]) => xhr.setRequestHeader(key, value));
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Storage rejected the image (HTTP ${xhr.status}).`));
    xhr.onerror = () => reject(new Error('The image upload failed. Check your connection.'));
    xhr.send(file);
  });
}

export function VendorOnboardingImageUpload({
  token,
  maxUploadBytes,
  onChange,
  onUploadingChange,
}: {
  token: string;
  maxUploadBytes: number;
  onChange: (ids: string[]) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isMenu, setIsMenu] = useState(false);
  const [altText, setAltText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  async function upload() {
    setError(null);
    if (images.length + files.length > 10) {
      setError('You can add up to ten images.');
      return;
    }
    if (altText.trim().length < 3) {
      setError('Describe the selected images in at least three characters.');
      return;
    }
    const invalid = files.find(
      (file) => !IMAGE_TYPES.includes(file.type) || file.size <= 0 || file.size > maxUploadBytes,
    );
    if (invalid) {
      setError(
        `Check ${invalid.name}. Use JPEG, PNG, WebP or AVIF files up to ${Math.round(maxUploadBytes / 1048576)} MB.`,
      );
      return;
    }

    setBusy(true);
    onUploadingChange(true);
    const added: UploadedImage[] = [];
    try {
      for (const [index, file] of files.entries()) {
        const ticketResponse = await fetch('/api/vendor-onboarding/media/presign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token,
            filename: file.name,
            contentType: file.type,
            sizeBytes: file.size,
            altText: `${altText.trim()} — ${file.name}`.slice(0, 200),
            isMenu,
          }),
        });
        const ticketBody = await ticketResponse.json();
        if (!ticketResponse.ok)
          throw new Error(ticketBody?.error?.message ?? 'Could not prepare the image upload.');
        const ticket = ticketBody.data as UploadTicket;
        await uploadBytes(ticket.uploadUrl, ticket.method, file, ticket.requiredHeaders ?? {});

        const completeResponse = await fetch(
          `/api/vendor-onboarding/media/${ticket.mediaId}/complete`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
          },
        );
        const completeBody = await completeResponse.json();
        if (!completeResponse.ok)
          throw new Error(completeBody?.error?.message ?? 'Could not verify the uploaded image.');
        added.push({ id: ticket.mediaId, name: file.name });
        const next = [...images, ...added];
        setImages(next);
        onChange(next.map((image) => image.id));
        setFiles(files.slice(index + 1));
        setProgress(Math.round(((index + 1) / files.length) * 100));
      }
      setFiles([]);
      setAltText('');
      setProgress(0);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'The image upload failed.');
    } finally {
      setBusy(false);
      onUploadingChange(false);
    }
  }

  async function removeImage(id: string) {
    setError(null);
    try {
      const response = await fetch(`/api/vendor-onboarding/media/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(body?.error?.message ?? 'Could not remove that image.');
        return;
      }
    } catch {
      setError('Could not reach the server to remove that image.');
      return;
    }
    const next = images.filter((image) => image.id !== id);
    setImages(next);
    onChange(next.map((image) => image.id));
  }

  return (
    <div className="flex flex-col gap-3 border border-border bg-muted/30 p-4">
      <div>
        <p className="text-sm font-medium">Add menu or business images</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          Choose image files from your device. Menu photos, food, venue and portfolio images are
          welcome. Up to ten images; you can skip this.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="onboard-images">Image files</Label>
        <label
          htmlFor="onboard-images"
          className="flex h-10 cursor-pointer items-center gap-2 border border-input bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          <ImagePlus className="size-4" aria-hidden />
          {files.length > 0
            ? `${files.length} file${files.length === 1 ? '' : 's'} selected`
            : 'Choose images'}
        </label>
        <input
          id="onboard-images"
          type="file"
          accept={IMAGE_TYPES.join(',')}
          multiple
          disabled={busy || images.length >= 10}
          onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
          className="sr-only"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="onboard-alt">Image description</Label>
        <Input
          id="onboard-alt"
          placeholder="e.g. Vegetarian wedding menu"
          maxLength={160}
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          disabled={busy}
        />
        <p className="text-xs text-muted-foreground">
          Used by screen readers to describe your images.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Switch id="onboard-is-menu" checked={isMenu} onCheckedChange={setIsMenu} disabled={busy} />
        <Label htmlFor="onboard-is-menu" className="cursor-pointer font-normal">
          These are menu images
        </Label>
      </div>

      {busy ? <Progress value={progress} aria-label="Image upload progress" /> : null}

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="button"
        variant="secondary"
        onClick={() => void upload()}
        disabled={busy || files.length === 0}
        className="self-start"
      >
        {busy ? 'Uploading images…' : 'Upload selected images'}
      </Button>

      {images.length ? (
        <ul className="flex flex-col gap-1.5" aria-label="Uploaded images">
          {images.map((image) => (
            <li
              key={image.id}
              className="flex items-center justify-between gap-3 border border-border bg-background px-3 py-2 text-xs"
            >
              <span className="truncate">{image.name}</span>
              <button
                type="button"
                onClick={() => void removeImage(image.id)}
                disabled={busy}
                className="shrink-0 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
