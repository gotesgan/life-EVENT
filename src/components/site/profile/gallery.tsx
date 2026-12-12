'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';

import { Dialog, DialogContent, DialogTitle } from '@/components/shadcn/dialog';
import type { ListingCardMedia } from '@/server/dto/listing.dto';

/**
 * Gallery with a keyboard-accessible lightbox.
 *
 * One large image plus a thumbnail strip; the enlarged view is a shadcn Dialog,
 * which supplies the focus trap, `aria-modal` and Escape handling. Left/Right
 * arrows move between images while it is open. Every thumbnail is a real
 * `<button>` naming what it opens.
 */
export function ProfileGallery({
  gallery,
  name,
}: {
  gallery: readonly ListingCardMedia[];
  name: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const count = gallery.length;

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((current) => {
        if (current === null) return current;
        return (current + delta + count) % count;
      });
    },
    [count],
  );

  useEffect(() => {
    if (activeIndex === null) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, step]);

  if (count === 0) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 border border-border bg-muted text-subtle">
        <ImageOff className="size-7" aria-hidden />
        <p className="font-mono text-[10px] tracking-[0.12em] uppercase">
          No photographs of {name} yet
        </p>
      </div>
    );
  }

  const active = activeIndex === null ? null : gallery[activeIndex];

  return (
    <>
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <button
          type="button"
          className="group absolute inset-0"
          onClick={() => setActiveIndex(0)}
          aria-label={`Open photo 1 of ${count} of ${name} at full size`}
        >
          <Image
            src={gallery[0].url}
            alt={gallery[0].alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            unoptimized={gallery[0].url.endsWith('.svg')}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.02]"
          />
        </button>
      </div>

      {count > 1 ? (
        <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
          {gallery.slice(1, 9).map((media, index) => {
            const realIndex = index + 1;
            return (
              <li key={`${media.url}-${realIndex}`}>
                <button
                  type="button"
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-muted"
                  onClick={() => setActiveIndex(realIndex)}
                  aria-label={`Open photo ${realIndex + 1} of ${count}`}
                >
                  <Image
                    src={media.url}
                    alt=""
                    fill
                    sizes="120px"
                    unoptimized={media.url.endsWith('.svg')}
                    className="object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <Dialog open={activeIndex !== null} onOpenChange={(open) => !open && setActiveIndex(null)}>
        <DialogContent
          showClose={false}
          className="max-w-5xl gap-0 border-0 bg-transparent p-0 shadow-none"
        >
          <DialogTitle className="sr-only">{`Photographs of ${name}`}</DialogTitle>
          {active ? (
            <div className="relative">
              <div className="relative aspect-[16/9] w-full bg-black">
                <Image
                  src={active.url}
                  alt={active.alt}
                  fill
                  sizes="90vw"
                  unoptimized={active.url.endsWith('.svg')}
                  className="object-contain"
                />
              </div>

              <div className="mt-2 flex items-center justify-between gap-4 bg-background px-4 py-2">
                <p className="text-xs text-muted-foreground">
                  {active.alt || name} · {(activeIndex ?? 0) + 1} of {count}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    aria-label="Close gallery"
                    className="p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
