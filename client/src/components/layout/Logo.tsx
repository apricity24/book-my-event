import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Doorlist home"
      className={`inline-flex items-center gap-2 font-display text-[22px] leading-none ${light ? 'text-paper' : 'text-ink'}`}
    >
      <span className="grid size-7 place-items-center rounded-md bg-ember text-white">
        <Ticket className="size-4" aria-hidden />
      </span>
      <span className={compact ? 'hidden sm:inline' : undefined}>Doorlist</span>
    </Link>
  );
}
