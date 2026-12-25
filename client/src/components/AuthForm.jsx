import { useFormSubmit } from '../hooks/useFormSubmit.js';
import ErrorMessage from './ErrorMessage.jsx';
import FormField from './FormField.jsx';

// Shared by the login and sign-up pages. `fields` describes the inputs.
export default function AuthForm({ title, fields, submitLabel, onSubmit, children }) {
  const { error, fieldErrors, submitting, handleSubmit } = useFormSubmit(onSubmit);

  return (
    <main className="page page-narrow">
      <p className="brand">KeepClose</p>
      <h1>{title}</h1>
      {/* The server validates, so its messages are shown instead of the browser's. */}
      <form onSubmit={handleSubmit} noValidate>
        <ErrorMessage error={error} />
        {fields.map((field) => (
          <FormField key={field.name} {...field} error={fieldErrors[field.name]} />
        ))}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait…' : submitLabel}
        </button>
      </form>
      {children}
    </main>
  );
}
