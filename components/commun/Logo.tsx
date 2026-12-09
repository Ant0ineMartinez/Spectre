/** Prisme du logo : la lumière blanche décomposée en spectre. Purement décoratif. */
export function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ flex: "none" }}>
      <g fill="none" strokeWidth="1.4" stroke="currentColor">
        <path d="M12 3 21 20H3Z" />
        <path d="M1 11h7" opacity="0.5" />
        <path d="M16 12l7-3M16.5 13.5l7 0M17 15l6 3" stroke="var(--logo-spectre, var(--sombre-lumiere))" />
      </g>
    </svg>
  );
}
