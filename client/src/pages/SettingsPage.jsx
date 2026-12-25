import { useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFormSubmit } from '../hooks/useFormSubmit.js';

export default function SettingsPage() {
  const { user, updateSettings } = useAuth();
  const { quietHours } = user;
  const [enabled, setEnabled] = useState(quietHours.enabled);
  const [saved, setSaved] = useState(false);

  // The saved zone may use an older name that the browser does not list.
  const timeZones = [...new Set([user.timeZone, ...Intl.supportedValuesOf('timeZone')])].sort();

  const { error, fieldErrors, submitting, handleSubmit } = useFormSubmit(async (values) => {
    await updateSettings({
      timeZone: values.timeZone,
      quietHours: {
        enabled,
        start: values.start ?? quietHours.start,
        end: values.end ?? quietHours.end,
      },
    });
    setSaved(true);
  });

  return (
    <>
      <h1>Settings</h1>
      <form onSubmit={handleSubmit} onChange={() => setSaved(false)} noValidate>
        <ErrorMessage error={error} />
        <FormField
          as="select"
          label="Time zone"
          name="timeZone"
          defaultValue={user.timeZone}
          error={fieldErrors.timeZone}
        >
          {timeZones.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replaceAll('_', ' ')}
            </option>
          ))}
        </FormField>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Quiet hours: wait until morning if someone falls due overnight
        </label>
        {enabled && (
          <div className="field-row">
            <FormField
              label="From"
              name="start"
              type="time"
              defaultValue={quietHours.start}
              error={fieldErrors['quietHours.start']}
            />
            <FormField
              label="Until"
              name="end"
              type="time"
              defaultValue={quietHours.end}
              error={fieldErrors['quietHours.end']}
            />
          </div>
        )}
        <button type="submit" disabled={submitting}>
          Save settings
        </button>
        {saved && <p role="status">Saved.</p>}
      </form>
    </>
  );
}
