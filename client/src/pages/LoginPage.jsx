import { Link } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const fields = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'current-password',
  },
];

export default function LoginPage() {
  const { login } = useAuth();

  return (
    <AuthForm title="Log in" fields={fields} submitLabel="Log in" onSubmit={login}>
      <p>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthForm>
  );
}
