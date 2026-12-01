export default function BackButton({ onClick, special = false }) {
  return (
    <button
      className={`back-button${special ? ' back-button--special' : ''}`}
      onClick={onClick}
      type="button"
      aria-label="Back"
      title="Back"
    >
      <span aria-hidden="true">&lt;</span>
    </button>
  );
}