import { useState } from 'react';

// Handles the busy and error states shared by every form.
export function useFormSubmit(onSubmit, { resetOnSuccess = false } = {}) {
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      if (resetOnSuccess) form.reset();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return { error, fieldErrors: error?.fields ?? {}, submitting, handleSubmit };
}
