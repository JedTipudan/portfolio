import { playOpening, setMotion, useAsk } from '../lib/motion';

/** Offered once to visitors whose device asks for less motion. Their answer is remembered. */
export function MotionPrompt() {
  if (!useAsk()) return null;
  return (
    <aside className="motion-ask" aria-label="Motion">
      <p><strong>This is the quiet version.</strong> Your device has animations turned off.</p>
      <div className="actions">
        <button type="button" className="button primary" onClick={playOpening}>Play with full motion</button>
        <button type="button" className="button" onClick={() => setMotion('calm')}>Keep it quiet</button>
      </div>
    </aside>
  );
}
