import { useState } from 'react';
import { useNavigate } from 'react-router';
import { apiRequest } from '../api/client.js';
import ErrorMessage from './ErrorMessage.jsx';

export default function DeletePerson({ person }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    setError(null);
    setDeleting(true);
    try {
      await apiRequest(`/people/${person.id}`, { method: 'DELETE' });
      navigate('/people', { replace: true });
    } catch (err) {
      setError(err);
      setDeleting(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        className="button-plain button-danger"
        onClick={() => setConfirming(true)}
      >
        Delete
      </button>
    );
  }

  return (
    <section className="confirm" aria-label="Confirm delete">
      <p>Delete {person.name}? This can’t be undone.</p>
      <ErrorMessage error={error} />
      <div className="actions">
        <button
          type="button"
          className="button-danger"
          disabled={deleting}
          onClick={handleDelete}
        >
          Yes, delete
        </button>
        <button
          type="button"
          className="button-plain"
          autoFocus
          onClick={() => setConfirming(false)}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}
