import { completeFollowUp, deleteFollowUp } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import { formatDay } from '../utils/dates.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';

// `children` is an optional heading, such as the person's name.
export default function FollowUpItem({ followUp, onChange, children }) {
  const { busy, error, run } = useAction();

  const act = (request) =>
    run(async () => {
      await request(followUp.id);
      onChange();
    });

  return (
    <li className="card">
      {children}
      <p>{followUp.text}</p>
      <p className="muted">{formatDay(followUp.dueOn)}</p>
      <div className="actions">
        <ActionButton disabled={busy} onClick={() => act(completeFollowUp)}>
          Done
        </ActionButton>
        <ActionButton disabled={busy} onClick={() => act(deleteFollowUp)}>
          Delete
        </ActionButton>
      </div>
      <ErrorMessage error={error} />
    </li>
  );
}
