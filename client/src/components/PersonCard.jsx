import { Link } from 'react-router';
import { oweReply } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import { capitalize, describeRhythm } from '../utils/people.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function PersonCard({ person, onChange }) {
  const { busy, error, run } = useAction();

  return (
    <li className="card">
      <div className="card-row">
        <Link to={`/people/${person.id}`}>
          <strong>{person.name}</strong>
          <span className="muted">
            {capitalize(person.relationship)} · {describeRhythm(person.rhythm)}
          </span>
        </Link>
        <StatusBadge status={person.contact.status} />
      </div>
      {person.owesReply ? (
        <p className="muted">You owe a reply</p>
      ) : (
        <ActionButton
          disabled={busy}
          aria-label={`I owe ${person.name} a reply`}
          onClick={() =>
            run(async () => {
              await oweReply(person.id);
              onChange();
            })
          }
        >
          I owe a reply
        </ActionButton>
      )}
      <ErrorMessage error={error} />
    </li>
  );
}
