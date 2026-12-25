import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import { GuestOnly, RequireUser } from './components/RouteGuards.jsx';
import { useAuth } from './context/AuthContext.jsx';
import EditPersonPage from './pages/EditPersonPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NewPersonPage from './pages/NewPersonPage.jsx';
import PeoplePage from './pages/PeoplePage.jsx';
import PersonPage from './pages/PersonPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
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
          <Route path="/people" element={<PeoplePage />} />
          <Route path="/people/new" element={<NewPersonPage />} />
          <Route path="/people/:id" element={<PersonPage />} />
          <Route path="/people/:id/edit" element={<EditPersonPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
