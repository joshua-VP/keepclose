import { useState } from 'react';
import { Link } from 'react-router';
import { useFormSubmit } from '../hooks/useFormSubmit.js';
import { RELATIONSHIPS, RHYTHM_UNITS, capitalize } from '../utils/people.js';
import ErrorMessage from './ErrorMessage.jsx';
import FormField from './FormField.jsx';

function toPerson(values) {
  return {
    name: values.name,
    relationship: values.relationship,
    // null clears a value that was saved before.
    phone: values.phone.trim() || null,
    rhythm: values.hasRhythm
      ? { every: Number(values.every), unit: values.unit }
      : null,
  };
}

export default function PersonForm({ person, submitLabel, cancelTo, onSave }) {
  const [hasRhythm, setHasRhythm] = useState(person ? Boolean(person.rhythm) : true);
  const { error, fieldErrors, submitting, handleSubmit } = useFormSubmit((values) =>
    onSave(toPerson(values)),
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage error={error} />
      <FormField
        label="Name"
        name="name"
        defaultValue={person?.name}
        error={fieldErrors.name}
      />
      <FormField
        as="select"
        label="Relationship"
        name="relationship"
        defaultValue={person?.relationship ?? 'friend'}
        error={fieldErrors.relationship}
      >
        {RELATIONSHIPS.map((value) => (
          <option key={value} value={value}>
            {capitalize(value)}
          </option>
        ))}
      </FormField>
      <FormField
        label="Phone with country code (optional)"
        name="phone"
        type="tel"
        placeholder="+91 98765 43210"
        defaultValue={person?.phone ?? ''}
        error={fieldErrors.phone}
      />
      <label className="checkbox">
        <input
          type="checkbox"
          name="hasRhythm"
          checked={hasRhythm}
          onChange={(event) => setHasRhythm(event.target.checked)}
        />
        Remind me to keep in touch
      </label>
      {hasRhythm && (
        <div className="field-row">
          <FormField
            label="Every"
            name="every"
            type="number"
            min="1"
            defaultValue={person?.rhythm?.every ?? 1}
            error={fieldErrors['rhythm.every']}
          />
          <FormField
            as="select"
            label="Unit"
            name="unit"
            defaultValue={person?.rhythm?.unit ?? 'weeks'}
            error={fieldErrors['rhythm.unit']}
          >
            {RHYTHM_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {capitalize(unit)}
              </option>
            ))}
          </FormField>
        </div>
      )}
      <div className="actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="button button-plain">
          Cancel
        </Link>
      </div>
    </form>
  );
}
