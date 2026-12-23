export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="ReadmeForge, back to top">
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M9.5 10.5 4.5 16l5 5.5M22.5 10.5l5 5.5-5 5.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18.5 7.5 13.5 24.5" stroke="#b8f26d" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24.5" cy="23.5" r="2.7" fill="#ff8a4c" />
        </svg>
      </span>
      <span className="brand__word">
        Readme<em>Forge</em>
      </span>
    </a>
  );
}
