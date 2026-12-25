import { Link } from 'react-router';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const fields = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password (at least 8 characters)',
    type: 'password',
    autoComplete: 'new-password',
  },
];

export default function RegisterPage() {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Create your account"
      fields={fields}
      submitLabel="Sign up"
      onSubmit={register}
    >
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthForm>
  );
}
