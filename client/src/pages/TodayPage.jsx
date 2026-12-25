import { useAuth } from '../context/AuthContext.jsx';

// Placeholder until the Today screen is built.
export default function TodayPage() {
  const { user } = useAuth();

  return (
    <>
      <h1>Hi, {user.name}</h1>
      <p>The people who need you today will show up here.</p>
    </>
  );
}
