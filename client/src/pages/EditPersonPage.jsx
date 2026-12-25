import { useNavigate, useParams } from 'react-router';
import { apiRequest } from '../api/client.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PersonForm from '../components/PersonForm.jsx';
import { useApi } from '../hooks/useApi.js';

export default function EditPersonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useApi(`/people/${id}`);

  async function handleSave(details) {
    await apiRequest(`/people/${id}`, { method: 'PATCH', body: details });
    navigate(`/people/${id}`, { replace: true });
  }

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <p role="status">Loading…</p>;

  return (
    <>
      <h1>Edit {data.person.name}</h1>
      <PersonForm
        person={data.person}
        submitLabel="Save changes"
        cancelTo={`/people/${id}`}
        onSave={handleSave}
      />
    </>
  );
}
