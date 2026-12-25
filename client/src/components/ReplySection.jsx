import { oweReply } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import { timeFromNow } from '../utils/dates.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import ReplyActions from './ReplyActions.jsx';

export default function ReplySection({ person, reply, onChange }) {
  const { busy, error, run } = useAction();

  if (!reply) {
    return (
      <div className="actions">
        <ActionButton
          disabled={busy}
          onClick={() =>
            run(async () => {
              await oweReply(person.id);
              onChange();
            })
          }
        >
          I owe a reply
        </ActionButton>
        <ErrorMessage error={error} />
      </div>
    );
  }

  const snoozed = reply.remindAt && new Date(reply.remindAt) > new Date();

  return (
    <section className="card">
      <p>
        <strong>You owe {person.name} a reply</strong>
        <span className="muted">
          Added {timeFromNow(reply.receivedAt)}
          {snoozed && ` · reminding you ${timeFromNow(reply.remindAt)}`}
        </span>
      </p>
      <div className="actions">
        <ReplyActions reply={reply} onChange={onChange} />
      </div>
    </section>
  );
}
