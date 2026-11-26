// Ikona kieliszka z prototypu: biała linia i zielona kropla.
export function IkonaKieliszka() {
  return (
    <svg viewBox="0 0 100 120" width="72" height="86" aria-hidden="true">
      <path
        d="M15 12h70L50 58z"
        fill="rgba(255,255,255,.08)"
        stroke="var(--text)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 58v42M30 104h40" stroke="var(--text)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="68" cy="22" r="7" fill="var(--ok)" />
    </svg>
  );
}
