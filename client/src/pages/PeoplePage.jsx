import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FormField from '../components/FormField.jsx';
import { useApi } from '../hooks/useApi.js';
import { capitalize, describeRhythm } from '../utils/people.js';

const SEARCH_DELAY_MS = 250;

export default function PeoplePage() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  // Wait for a pause in typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const { data, error, loading, retry } = useApi(`/people${query}`);
  const people = data?.people;

  return (
    <>
      <div className="page-header">
        <h1>People</h1>
        <Link to="/people/new" className="button">
          Add person
        </Link>
      </div>
      <FormField
        label="Search by name"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <ErrorMessage error={error} onRetry={retry} />
      {loading && !people && <p role="status">Loading…</p>}
      {people?.length === 0 && (
        <p role="status">
          {search
            ? `Nobody matches “${search}”.`
            : 'Nobody here yet. Add someone you want to stay close to.'}
        </p>
      )}
      {people?.length > 0 && (
        <ul className="list">
          {people.map((person) => (
            <li key={person.id}>
              <Link to={`/people/${person.id}`} className="card">
                <strong>{person.name}</strong>
                <span className="muted">
                  {capitalize(person.relationship)} · {describeRhythm(person.rhythm)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
