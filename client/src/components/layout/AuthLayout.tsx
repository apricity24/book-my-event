import type { ReactNode } from 'react';
import { Logo } from './Logo';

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
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <Logo light />
        <div>
          <p className="font-display text-4xl leading-tight font-medium">
            Good seats go quickly.
            <br />
            Book yours in a minute.
          </p>
          <p className="mt-5 max-w-sm text-sm text-paper/60">
            Concerts, conferences, sport, theatre and more — all in one place, with bookings you can
            manage until the doors open.
          </p>
        </div>
        <p className="text-xs text-paper/40">Doorlist</p>
      </aside>
      <main className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-1.5 mb-7 text-sm text-ink-muted">{subtitle}</p>
          {children}
          <p className="mt-6 text-center text-sm text-ink-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
