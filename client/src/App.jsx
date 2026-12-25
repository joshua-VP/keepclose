import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import { GuestOnly, RequireUser } from './components/RouteGuards.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TodayPage from './pages/TodayPage.jsx';

export default function App() {
  const { status, retry } = useAuth();

  if (status === 'loading') {
    return (
      <main className="page" role="status">
        Loading…
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="page">
        <p role="alert" className="alert">
          KeepClose can’t reach the server right now.
        </p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireUser />}>
        <Route element={<Layout />}>
          <Route path="/" element={<TodayPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
