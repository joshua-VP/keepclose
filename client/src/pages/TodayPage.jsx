import { useEffect } from 'react';
import { Link } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FollowUpItem from '../components/FollowUpItem.jsx';
import LogButtons from '../components/LogButtons.jsx';
import PhoneLinks from '../components/PhoneLinks.jsx';
import ReplyActions from '../components/ReplyActions.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { timeFromNow } from '../utils/dates.js';

const REFRESH_MS = 60 * 1000;

function PersonLink({ person }) {
  return (
    <Link to={`/people/${person.id}`}>
      <strong>{person.name}</strong>
    </Link>
  );
}

function EmptyState({ hasPeople }) {
  if (hasPeople) return <p role="status">You’re all caught up. Nobody is waiting on you.</p>;

  return (
    <>
      <p>Add the people you want to stay close to, and they’ll show up here when it’s time.</p>
      <Link to="/people/new" className="button">
        Add your first person
      </Link>
    </>
  );
}

export default function TodayPage() {
  const { user } = useAuth();
  const { data, error, reload } = useApi('/today');

  // Timers run out while the page is open, so check again now and then.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') reload();
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [reload]);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <p role="status">Loading…</p>;

  const { contacts, replies, followUps, hasPeople } = data;
  const isEmpty = contacts.length + replies.length + followUps.length === 0;

  return (
    <>
      <p className="muted">Hi, {user.name}</p>
      <h1>Who needs you today?</h1>
      {isEmpty && <EmptyState hasPeople={hasPeople} />}

      {replies.length > 0 && (
        <section>
          <h2>Waiting for your reply</h2>
          <ul className="list">
            {replies.map((reply) => (
              <li key={reply.id} className="card">
                <PersonLink person={reply.person} />
                <p className="muted">Added {timeFromNow(reply.receivedAt)}</p>
                <div className="actions">
                  <PhoneLinks person={reply.person} />
                  <ReplyActions reply={reply} onChange={reload} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {contacts.length > 0 && (
        <section>
          <h2>Time to get in touch</h2>
          <ul className="list">
            {contacts.map((person) => (
              <li key={person.id} className="card">
                <div className="card-row">
                  <PersonLink person={person} />
                  <StatusBadge status={person.contact.status} />
                </div>
                <p className="muted">Due {timeFromNow(person.contact.dueAt)}</p>
                <div className="actions">
                  <PhoneLinks person={person} />
                  <LogButtons person={person} onChange={reload} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {followUps.length > 0 && (
        <section>
          <h2>Follow-ups</h2>
          <ul className="list">
            {followUps.map((followUp) => (
              <FollowUpItem key={followUp.id} followUp={followUp} onChange={reload}>
                <PersonLink person={followUp.person} />
              </FollowUpItem>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
