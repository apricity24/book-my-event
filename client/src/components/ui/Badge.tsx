import type { ReactNode } from 'react';

type Tone = 'neutral' | 'ember' | 'moss' | 'amber' | 'ink';

const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft',
  ember: 'bg-ember-tint text-ember-dark',
  moss: 'bg-moss-tint text-moss',
  amber: 'bg-amber-tint text-amber-ink',
  ink: 'bg-ink text-paper',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
