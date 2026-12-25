import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { logout } = useAuth();
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(`Could not log out: ${err.message}`);
    }
  }

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          KeepClose
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Today
          </NavLink>
          <NavLink to="/people">People</NavLink>
          <NavLink to="/settings">Settings</NavLink>
        </nav>
        <button type="button" className="button-plain button-small" onClick={handleLogout}>
          Log out
        </button>
      </header>
      <main className="page">
        {error && (
          <p role="alert" className="alert">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </>
  );
}
