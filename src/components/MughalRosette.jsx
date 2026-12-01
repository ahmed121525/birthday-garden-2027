export default function MughalRosette({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="39" />
        {Array.from({ length: 8 }, (_, index) => (
          <g key={index} transform={`rotate(${index * 45} 50 50)`}>
            <path d="M50 11 C59 22 61 32 50 41 C39 32 41 22 50 11 Z" />
            <path d="M50 15 L50 7" />
          </g>
        ))}
        <path d="M50 35 L65 50 L50 65 L35 50 Z" />
        <path d="M50 41 L59 50 L50 59 L41 50 Z" />
        <circle cx="50" cy="50" r="4.5" />
        <circle cx="50" cy="50" r="1.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}