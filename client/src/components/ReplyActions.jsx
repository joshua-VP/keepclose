import { settleReply, snoozeReply } from '../api/tracking.js';
import { useAction } from '../hooks/useAction.js';
import ActionButton from './ActionButton.jsx';
import ErrorMessage from './ErrorMessage.jsx';

export default function ReplyActions({ reply, onChange }) {
  const { busy, error, run } = useAction();

  const act = (request) =>
    run(async () => {
      await request();
      onChange();
    });

  return (
    <>
      <ActionButton disabled={busy} onClick={() => act(() => settleReply(reply.id, 'replied'))}>
        Replied
      </ActionButton>
      <ActionButton disabled={busy} onClick={() => act(() => snoozeReply(reply.id))}>
        Remind me in 3 hours
      </ActionButton>
      <ActionButton
        disabled={busy}
        onClick={() => act(() => settleReply(reply.id, 'dismissed'))}
      >
        No reply needed
      </ActionButton>
      <ErrorMessage error={error} />
    </>
  );
}
