import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth-store';
import { Role } from '../types/domain';

export const Layout = () => {
  const { isAuthenticated, user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-semibold">
            Legal Marketplace
          </Link>
          <nav className="flex items-center gap-4">
            {isAuthenticated && user?.role === Role.CLIENT && (
              <>
                <NavLink to="/client/dashboard" className="nav-link">
                  My Cases
                </NavLink>
                <NavLink to="/client/cases/new" className="nav-link">
                  Create Case
                </NavLink>
              </>
            )}
            {isAuthenticated && user?.role === Role.LAWYER && (
              <>
                <NavLink to="/lawyer/marketplace" className="nav-link">
                  Marketplace
                </NavLink>
                <NavLink to="/lawyer/my-quotes" className="nav-link">
                  My Quotes
                </NavLink>
              </>
            )}
            {isAuthenticated ? (
              <button
                type="button"
                className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                onClick={() => logout()}
              >
                Sign out
              </button>
            ) : (
              <NavLink to="/login" className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">
                Sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
};


