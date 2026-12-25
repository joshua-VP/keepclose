import { addFollowUp } from '../api/tracking.js';
import { useFormSubmit } from '../hooks/useFormSubmit.js';
import { tomorrow } from '../utils/dates.js';
import FollowUpItem from './FollowUpItem.jsx';
import FormField from './FormField.jsx';

export default function FollowUpsSection({ person, followUps, onChange }) {
  const { error, fieldErrors, submitting, handleSubmit } = useFormSubmit(
    async (values) => {
      await addFollowUp(person.id, values);
      onChange();
    },
    { resetOnSuccess: true },
  );

  return (
    <section>
      <h2>Follow-ups</h2>
      <ul className="list">
        {followUps.map((followUp) => (
          <FollowUpItem key={followUp.id} followUp={followUp} onChange={onChange} />
        ))}
      </ul>
      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Remember to ask or do"
          name="text"
          placeholder="Ask how the interview went"
          error={fieldErrors.text ?? (error && !error.fields.dueOn ? error.message : null)}
        />
        <FormField
          label="On"
          name="dueOn"
          type="date"
          defaultValue={tomorrow()}
          error={fieldErrors.dueOn}
        />
        <button type="submit" disabled={submitting}>
          Add follow-up
        </button>
      </form>
    </section>
  );
}
