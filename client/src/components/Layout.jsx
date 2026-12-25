import { useState } from 'react';
import { Link, Outlet } from 'react-router';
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
        <button type="button" className="button-plain" onClick={handleLogout}>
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
