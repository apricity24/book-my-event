import { LogOut } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Logo } from './Logo';

const navLink = ({ isActive }: { isActive: boolean }) =>
  `relative px-1 py-4 text-sm font-medium transition-colors ${
    isActive
      ? 'text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-ember'
      : 'text-ink-muted hover:text-ink'
  }`;

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 sm:gap-8 sm:px-6">
          <Logo />
          <nav aria-label="Main" className="flex flex-1 items-center gap-4 sm:gap-6">
            <NavLink to="/" end className={navLink}>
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
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-soft sm:inline">{user?.name}</span>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-ink-muted hover:bg-sunken hover:text-ink"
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
      <footer className="border-t border-line py-6 text-center text-xs text-ink-muted">
        Doorlist · Event ticket booking
      </footer>
    </div>
  );
}
