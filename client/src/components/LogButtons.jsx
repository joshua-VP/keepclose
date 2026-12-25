import { logContact } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';

const OPTIONS = [
  { type: 'call', label: 'I called' },
  { type: 'text', label: 'I texted' },
  { type: 'visit', label: 'We met' },
];

// One tap records contact that just happened.
export default function LogButtons({ person, onChange }) {
  const { busy, error, run } = useAction();

  const log = (type) =>
    run(async () => {
      await logContact(person.id, { type });
      onChange();
    });

  return (
    <>
      {OPTIONS.map(({ type, label }) => (
        <ActionButton
          key={type}
          disabled={busy}
          aria-label={`${label}: ${person.name}`}
          onClick={() => log(type)}
        >
          {label}
        </ActionButton>
      ))}
      <ErrorMessage error={error} />
    </>
  );
}
