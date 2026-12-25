import { deleteInteraction, logContact } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import { useFormSubmit } from '../hooks/useFormSubmit.js';
import { formatDateTime } from '../utils/dates.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import FormField from './FormField.jsx';

const TYPE_LABELS = { call: 'Call', text: 'Text', visit: 'Met up', other: 'Other' };

export default function HistorySection({ person, interactions, onChange }) {
  const { busy, error: deleteError, run } = useAction();
  const { error, fieldErrors, submitting, handleSubmit } = useFormSubmit(
    async ({ type, happenedAt, note }) => {
      await logContact(person.id, {
        type,
        note,
        // The field is in local time. Left empty, the server uses "now".
        happenedAt: happenedAt ? new Date(happenedAt).toISOString() : undefined,
      });
      onChange();
    },
    { resetOnSuccess: true },
  );

  const handleDelete = (id) =>
    run(async () => {
      await deleteInteraction(id);
      onChange();
    });

  return (
    <section>
      <h2>Contact history</h2>
      <ErrorMessage error={deleteError} />
      {interactions.length === 0 && <p className="muted">Nothing logged yet.</p>}
      <ul className="list">
        {interactions.map((item) => (
          <li key={item.id} className="card card-row">
            <span>
              <strong>{TYPE_LABELS[item.type]}</strong>
              <span className="muted">{formatDateTime(item.happenedAt)}</span>
              {item.note}
            </span>
            <ActionButton
              disabled={busy}
              aria-label={`Delete ${TYPE_LABELS[item.type]} from ${formatDateTime(item.happenedAt)}`}
              onClick={() => handleDelete(item.id)}
            >
              Delete
            </ActionButton>
          </li>
        ))}
      </ul>
      <details>
        <summary>Log earlier contact or add details</summary>
        <form onSubmit={handleSubmit} noValidate>
          <ErrorMessage error={error} />
          <FormField as="select" label="How" name="type" error={fieldErrors.type}>
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormField>
          <FormField
            label="When (leave empty for now)"
            name="happenedAt"
            type="datetime-local"
            error={fieldErrors.happenedAt}
          />
          <FormField label="Note (optional)" name="note" error={fieldErrors.note} />
          <button type="submit" disabled={submitting}>
            Log contact
          </button>
        </form>
      </details>
    </section>
  );
}
