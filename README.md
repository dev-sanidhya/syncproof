# syncproof

Two devices edit the same record offline. SyncProof shows what whole-record last-write-wins, field-level merge and server-wins each keep, and which edits get lost.

Offline-first mobile apps have to decide what happens when two phones edit the same record before they sync. SyncProof takes a base record and each device's offline edits, then shows the final record under three strategies and counts the edits each one silently throws away. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Timestamps are device clocks in milliseconds. Real apps often need hybrid logical clocks because device clocks drift.
