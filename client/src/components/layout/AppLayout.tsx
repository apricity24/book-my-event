import { LogOut } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Logo } from './Logo';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors sm:px-3 ${
    isActive ? 'bg-sunken text-ink' : 'text-ink-muted hover:bg-sunken/60 hover:text-ink'
  }`;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const eventsActive = pathname === '/' || pathname.startsWith('/events');

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
          <Logo compact />
          <nav aria-label="Main" className="flex flex-1 items-center gap-1">
            <NavLink to="/" className={() => navLink({ isActive: eventsActive })}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={navLink}>
              My bookings
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLink}>
                Manage
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-2">
            <span
              className="grid size-8 place-items-center rounded-full bg-ink text-xs font-semibold text-paper"
              title={user?.name}
              aria-hidden
            >
              {initials(user?.name ?? '')}
            </span>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-ink-muted transition-colors hover:bg-sunken hover:text-ink"
            >
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">Sign out</span>
              <span className="sr-only sm:hidden">Sign out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-ink-muted sm:px-6">
          <Logo compact />
          <p>Cancel any booking until the doors open.</p>
        </div>
      </footer>
    </div>
  );
}
