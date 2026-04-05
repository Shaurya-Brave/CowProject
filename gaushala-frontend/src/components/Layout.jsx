import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            🐄
          </span>
          <div>
            <strong>Gaushala</strong>
            <small>Cow management</small>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/cows" className={({ isActive }) => (isActive ? 'active' : '')}>
            Cows
          </NavLink>
          <NavLink to="/expenses" className={({ isActive }) => (isActive ? 'active' : '')}>
            Expenses
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="user-name">{user?.name}</span>
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </div>
          {isAdmin && <p className="hint">You can add and edit records.</p>}
          {!isAdmin && <p className="hint">Read-only (viewer).</p>}
          <button type="button" className="btn btn-ghost btn-block" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
