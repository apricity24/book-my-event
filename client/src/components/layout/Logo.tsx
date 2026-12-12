import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight ${light ? 'text-paper' : 'text-ink'}`}
    >
      <span className="grid size-7 place-items-center rounded-sm bg-ember text-white">
        <Ticket className="size-4" aria-hidden />
      </span>
      Doorlist
    </Link>
  );
}
