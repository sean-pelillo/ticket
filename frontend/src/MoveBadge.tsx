export function MoveBadge({ pending }: { pending: boolean }) {
  return (
    <span
      className="drop-placement-badge"
      role="status"
      aria-label={pending ? "Saving move" : "Move saved"}
    >
      {pending ? (
        <span className="drop-spinner" />
      ) : (
        <span className="drop-check-circle">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 8l3 3 7-7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </span>
  );
}
