import { whatsAppLink } from '../utils/people.js';

export default function PhoneLinks({ person }) {
  if (!person.phone) return null;

  return (
    <>
      <a className="button" href={`tel:${person.phone}`} aria-label={`Call ${person.name}`}>
        Call
      </a>
      <a
        className="button"
        href={whatsAppLink(person.phone)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open WhatsApp chat with ${person.name}`}
      >
        WhatsApp
      </a>
    </>
  );
}
