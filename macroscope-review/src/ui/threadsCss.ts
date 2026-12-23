// The 4rem column and its gap are those of pr-status's rows, and the negative margin cancels ListRow's padding.
export const THREADS_CSS = `
.macroscope-review-threads { container-type: inline-size; margin-inline: calc(-1 * var(--iv-space-2)); }
.macroscope-review-thread { display: grid; grid-template-columns: minmax(4rem, max-content) minmax(0, 1fr); align-items: baseline; gap: var(--iv-space-2); }
.macroscope-review-text { display: flex; flex-direction: column; gap: var(--iv-space-half); min-width: 0; }
.macroscope-review-title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
.macroscope-review-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--iv-text-muted); font-size: var(--iv-text-xs); }
@container (min-width: 48rem) {
  .macroscope-review-text { flex-direction: row; align-items: baseline; gap: var(--iv-space-3); }
  .macroscope-review-title { flex: 1; min-width: 0; }
  .macroscope-review-path { flex: none; max-width: 40%; }
}
`
