'use client';

import { Moon, Sun } from 'lucide-react';
import { useMantineColorScheme } from '@mantine/core';

import { Button } from '@/components/shadcn/button';

/**
 * Light/dark switch for the new surfaces.
 *
 * It drives Mantine's colour-scheme manager rather than touching the DOM, so
 * the preference keeps flowing through the existing cookie + localStorage
 * pipeline and the legacy pages stay in sync. When the last Mantine page is
 * gone this becomes a small framework-free hook over the same storage keys.
 */
export function ThemeToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
