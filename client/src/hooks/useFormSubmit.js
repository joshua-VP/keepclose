import { useState } from 'react';

// Handles the busy and error states shared by every form.
export function useFormSubmit(onSubmit) {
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
    } finally {
      setSubmitting(false);
    }
  }

  return { error, fieldErrors: error?.fields ?? {}, submitting, handleSubmit };
}
