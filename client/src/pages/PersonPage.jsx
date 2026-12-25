import { Link, useParams } from 'react-router';
import DeletePerson from '../components/DeletePerson.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { capitalize, describeRhythm, whatsAppLink } from '../utils/people.js';

export default function PersonPage() {
  const { id } = useParams();
  const { data, error, retry } = useApi(`/people/${id}`);

  if (error?.status === 404) {
    return (
      <>
        <h1>Person not found</h1>
        <Link to="/people">Back to people</Link>
      </>
    );
  }
  if (error) return <ErrorMessage error={error} onRetry={retry} />;
  if (!data) return <p role="status">Loading…</p>;

  const { person } = data;

  return (
    <>
      <Link to="/people">← People</Link>
      <h1>{person.name}</h1>
      <p className="muted">
        {capitalize(person.relationship)} · {describeRhythm(person.rhythm)}
      </p>
      {person.phone && (
        <div className="actions">
          <a className="button" href={`tel:${person.phone}`}>
            Call
          </a>
          <a
            className="button"
            href={whatsAppLink(person.phone)}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </div>
      )}
      <div className="actions">
        <Link to={`/people/${id}/edit`} className="button button-plain">
          Edit
        </Link>
        <DeletePerson person={person} />
      </div>
    </>
  );
}
