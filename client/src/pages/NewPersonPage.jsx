import { useNavigate } from 'react-router';
import { apiRequest } from '../api/client.js';
import PersonForm from '../components/PersonForm.jsx';

export default function NewPersonPage() {
  const navigate = useNavigate();

  async function handleSave(details) {
    const data = await apiRequest('/people', { method: 'POST', body: details });
    navigate(`/people/${data.person.id}`, { replace: true });
  }

  return (
    <>
      <h1>Add person</h1>
      <PersonForm submitLabel="Add person" cancelTo="/people" onSave={handleSave} />
    </>
  );
}
