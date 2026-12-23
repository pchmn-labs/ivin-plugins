// Inline rather than the manifest's `style`: a review plugin draws PrStatusRow inside its own contribution, where a scoped stylesheet stops.
// Flat under both surfaces: the composer right under it is the one raised thing there.
// The card sits outside the transcript's scroll: without a height limit, a long review pushes the buttons under the composer.
// A pill's baseline is its icon's, so an empty text before the pills gives their row the label's baseline.
export const CARD_CSS = `
.pr-status-band { padding: var(--iv-space-1) var(--iv-space-6) var(--iv-space-3); }
.pr-status-divider { border-top: 1px solid var(--iv-border); margin-bottom: var(--iv-space-3); }
.pr-status-card {
  border: 1px solid var(--iv-border);
  border-radius: var(--iv-radius-md);
  background: color-mix(in srgb, var(--iv-bg-raised) 50%, transparent);
}
.pr-status-card button:not(:disabled) { cursor: pointer; }
.pr-status-card code { padding: 1px var(--iv-space-1); border-radius: var(--iv-radius-sm); background: var(--iv-bg-active); font-family: var(--iv-font-mono); font-size: 0.92em; }
.pr-status-head { display: flex; align-items: center; gap: var(--iv-space-2); padding: var(--iv-space-2) var(--iv-space-3); min-height: 44px; }
.pr-status-fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows var(--iv-duration-base) var(--iv-ease-out), opacity var(--iv-duration-base) var(--iv-ease-out); }
.pr-status-fold[data-open=true] { grid-template-rows: 1fr; opacity: 1; }
.pr-status-fold > div { min-height: 0; overflow: hidden; }
.pr-status-content { border-top: 1px solid var(--iv-border); }
.pr-status-content > .pr-status-body { max-height: 35vh; overflow-y: auto; }
.pr-status-spinner { display: block; flex: none; width: 10px; height: 10px; }
.pr-status-body { display: flex; flex-direction: column; padding-top: var(--iv-space-2); }
.pr-status-body:last-child { padding-bottom: var(--iv-space-2); }
.pr-status-row { display: grid; grid-template-columns: 4rem minmax(0, 1fr); align-items: baseline; align-content: center; gap: var(--iv-space-2); padding: var(--iv-space-1) var(--iv-space-3); min-height: 32px; }
.pr-status-row > div > :has(> .iv-pill:first-child)::before { content: "\\200b"; width: 0; margin-right: calc(-1 * var(--iv-space-2)); font-size: var(--iv-text-sm); line-height: var(--iv-text-sm-lh); }
.pr-status-detail { padding: 0 var(--iv-space-3) var(--iv-space-1); }
.pr-status-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--iv-space-2); padding: var(--iv-space-2) var(--iv-space-3) var(--iv-space-3); }
.pr-status-number { display: inline-flex; align-items: center; gap: var(--iv-space-1); flex: none; color: inherit; text-decoration: none; border-radius: var(--iv-radius-sm); }
.pr-status-number:hover span { color: var(--iv-text); text-decoration: underline; }
.pr-status-toggle { all: unset; cursor: pointer; flex: 1 1 0; min-width: 0; display: flex; align-items: center; gap: var(--iv-space-2); border-radius: var(--iv-radius-sm); }
.pr-status-toggle:focus-visible { outline: 2px solid var(--iv-focus-ring); outline-offset: 2px; }
.pr-status-title { flex: 1 1 0; min-width: 0; overflow: hidden; white-space: nowrap; color: var(--iv-text-prose); }
.pr-status-title.cut { mask-image: linear-gradient(to right, #000 85%, transparent); }
.pr-status-toggle:hover .pr-status-title { color: var(--iv-text); }
.pr-status-chevron { all: unset; display: inline-flex; flex: none; color: var(--iv-text-faint); transition: transform var(--iv-duration-base) var(--iv-ease-out); }
.pr-status-chevron.folded { transform: rotate(-90deg); }
.pr-status-cards { display: flex; flex-direction: column; gap: var(--iv-space-2); }
`
