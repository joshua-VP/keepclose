import { useState } from 'react';
import FormField from './FormField.jsx';

// Shared by the login and sign-up pages. `fields` describes the inputs.
export default function AuthForm({ title, fields, submitLabel, onSubmit, children }) {
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  const fieldErrors = error?.fields ?? {};

  return (
    <main className="page page-narrow">
      <p className="brand">KeepClose</p>
      <h1>{title}</h1>
      {/* The server validates, so its messages are shown instead of the browser's. */}
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p role="alert" className="alert">
            {error.message}
          </p>
        )}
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
