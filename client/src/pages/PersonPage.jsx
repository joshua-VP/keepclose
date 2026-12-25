import { Link, useParams } from 'react-router';
import DeletePerson from '../components/DeletePerson.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FollowUpsSection from '../components/FollowUpsSection.jsx';
import HistorySection from '../components/HistorySection.jsx';
import LogButtons from '../components/LogButtons.jsx';
import NotesSection from '../components/NotesSection.jsx';
import PhoneLinks from '../components/PhoneLinks.jsx';
import ReplySection from '../components/ReplySection.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useApi } from '../hooks/useApi.js';
import { timeFromNow } from '../utils/dates.js';
import { capitalize, describeRhythm } from '../utils/people.js';

export default function PersonPage() {
  const { id } = useParams();
  const { data, error, reload } = useApi(`/people/${id}`);

  if (error?.status === 404) {
    return (
      <>
        <h1>Person not found</h1>
        <Link to="/people">Back to people</Link>
      </>
    );
  }
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <p role="status">Loading…</p>;

  const { person, reply, followUps, interactions } = data;

  return (
    <>
      <Link to="/people">← People</Link>
      <div className="page-header">
        <h1>{person.name}</h1>
        <StatusBadge status={person.contact.status} />
      </div>
      <p className="muted">
        {capitalize(person.relationship)} · {describeRhythm(person.rhythm)}
        <br />
        {person.lastContactedAt
          ? `Last in touch ${timeFromNow(person.lastContactedAt)}`
          : 'No contact logged yet'}
      </p>
      <div className="actions">
        <PhoneLinks person={person} />
        <LogButtons person={person} onChange={reload} />
      </div>
      <ReplySection person={person} reply={reply} onChange={reload} />
      <NotesSection person={person} onChange={reload} />
      <FollowUpsSection person={person} followUps={followUps} onChange={reload} />
      <HistorySection person={person} interactions={interactions} onChange={reload} />
      <div className="actions page-footer">
        <Link to={`/people/${id}/edit`} className="button button-plain">
          Edit
        </Link>
        <DeletePerson person={person} />
      </div>
    </>
  );
}
