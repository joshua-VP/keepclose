import { addNote, deleteNote } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import { useFormSubmit } from '../hooks/useFormSubmit.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import FormField from './FormField.jsx';

export default function NotesSection({ person, onChange }) {
  const { busy, error: deleteError, run } = useAction();
  const { error, submitting, handleSubmit } = useFormSubmit(
    async ({ text }) => {
      await addNote(person.id, text);
      onChange();
    },
    { resetOnSuccess: true },
  );

  const handleDelete = (noteId) =>
    run(async () => {
      await deleteNote(person.id, noteId);
      onChange();
    });

  return (
    <section>
      <h2>Notes</h2>
      <ErrorMessage error={deleteError} />
      <ul className="list">
        {person.notes.map((note) => (
          <li key={note.id} className="card card-row">
            <span>{note.text}</span>
            <ActionButton
              disabled={busy}
              aria-label={`Delete note: ${note.text}`}
              onClick={() => handleDelete(note.id)}
            >
              Delete
            </ActionButton>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Something worth remembering"
          name="text"
          placeholder="Allergic to nuts"
          error={error && (error.fields.text ?? error.message)}
        />
        <button type="submit" disabled={submitting}>
          Add note
        </button>
      </form>
    </section>
  );
}
