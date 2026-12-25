export default function ErrorMessage({ error, onRetry }) {
  if (!error) return null;

  return (
    <div role="alert" className="alert">
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
