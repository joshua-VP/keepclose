export default function ActionButton({ children, ...props }) {
  return (
    <button type="button" className="button-plain button-small" {...props}>
      {children}
    </button>
  );
}
