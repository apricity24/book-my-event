import { CalendarCheck, LayoutDashboard, LogOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { User } from '../../api/types';

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

const item =
  'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink transition-colors hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-none';

interface AccountMenuProps {
  user: User;
  onSignOut: () => void;
}

export function AccountMenu({ user, onSignOut }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="grid size-9 place-items-center rounded-full bg-ink text-xs font-semibold text-paper ring-offset-2 ring-offset-paper transition-shadow hover:ring-2 hover:ring-line-strong focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:outline-none aria-expanded:ring-2 aria-expanded:ring-ink/30"
      >
        {initials(user.name)}
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="modal-in absolute right-0 z-40 mt-2 w-64 origin-top-right rounded-xl border border-line bg-surface p-1.5 shadow-pop"
        >
          <div className="px-2.5 pt-2 pb-2.5">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              {user.role === 'admin' && (
                <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-medium text-ink-soft ring-1 ring-line ring-inset">
                  Admin
                </span>
              )}
            </div>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" role="separator" />
          <Link to="/bookings" role="menuitem" className={item} onClick={close}>
            <CalendarCheck className="size-4 text-ink-muted" aria-hidden />
            My bookings
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" role="menuitem" className={item} onClick={close}>
              <LayoutDashboard className="size-4 text-ink-muted" aria-hidden />
              Manage events
            </Link>
          )}
          <div className="my-1 h-px bg-line" role="separator" />
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={() => {
              close();
              onSignOut();
            }}
          >
            <LogOut className="size-4 text-ink-muted" aria-hidden />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
