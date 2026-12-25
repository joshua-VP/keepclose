import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

// Temporary page that proves the client, API and database are connected.
export default function StatusPage() {
  const [message, setMessage] = useState('Checking server…');

  useEffect(() => {
    apiRequest('/health')
      .then(() => setMessage('Server OK, database connected'))
      .catch((error) => setMessage(`Problem: ${error.message}`));
  }, []);

  return (
    <main className="page">
      <h1>KeepClose</h1>
      <p>Keep in touch with the people who matter.</p>
      <p role="status">{message}</p>
    </main>
  );
}
