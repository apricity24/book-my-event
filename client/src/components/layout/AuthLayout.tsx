import type { ReactNode } from 'react';
import { EventCover } from '../events/EventCover';
import { Logo } from './Logo';

const COLUMNS = [
  [
    { category: 'concert', seed: 'AUTH-1', grow: 'flex-[1.5]' },
    { category: 'workshop', seed: 'AUTH-6', grow: 'flex-1' },
    { category: 'theatre', seed: 'AUTH-3', grow: 'flex-[1.1]' },
  ],
  [
    { category: 'comedy', seed: 'AUTH-2', grow: 'flex-1' },
    { category: 'festival', seed: 'AUTH-5', grow: 'flex-[1.5]' },
    { category: 'sports', seed: 'AUTH-4', grow: 'flex-1' },
  ],
] as const;

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-2 mb-8 text-[15px] text-ink-muted">{subtitle}</p>
          {children}
          <p className="mt-6 text-sm text-ink-muted">{footer}</p>
        </div>
        <p className="text-xs text-ink-muted">Cancel any booking until the doors open.</p>
      </main>

      <aside className="relative hidden overflow-hidden bg-ink p-10 lg:flex lg:flex-col lg:justify-end">
        <div className="absolute inset-0 flex gap-3 p-10 pb-56" aria-hidden>
          {COLUMNS.map((column, index) => (
            <div key={index} className={`flex flex-1 flex-col gap-3 ${index === 1 ? 'pt-12' : ''}`}>
              {column.map((tile) => (
                <div key={tile.seed} className={`min-h-0 overflow-hidden rounded-lg ${tile.grow}`}>
                  <EventCover category={tile.category} seed={tile.seed} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="relative">
          <p className="font-display text-4xl leading-tight text-paper">
            Good seats go quickly. Book yours in a minute.
          </p>
          <p className="mt-3 max-w-md text-sm text-paper/60">
            Concerts, conferences, sport, theatre and more, with bookings you can manage until the
            doors open.
          </p>
        </div>
      </aside>
    </div>
  );
}
