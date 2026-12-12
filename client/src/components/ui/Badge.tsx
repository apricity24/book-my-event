import type { ReactNode } from 'react';

type Tone = 'neutral' | 'ember' | 'moss' | 'amber' | 'ink';

const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-soft ring-1 ring-inset ring-line',
  ember: 'bg-ember-tint text-ember-dark ring-1 ring-inset ring-ember/20',
  moss: 'bg-moss-tint text-moss ring-1 ring-inset ring-moss/15',
  amber: 'bg-amber-tint text-amber-ink ring-1 ring-inset ring-amber-ink/15',
  ink: 'bg-ink text-paper',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
