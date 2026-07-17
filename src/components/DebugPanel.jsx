import { useState } from 'react';

export default function DebugPanel({ debugInfo }) {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <button
        onClick={() => setVisible(true)}
        className="fixed bottom-4 right-4 z-50 text-xs text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 rounded-lg px-3 py-1.5 border border-white/10 transition-colors"
      >
        Debug
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-black/80 backdrop-blur-md rounded-xl border border-white/10 p-3 min-w-[200px] text-xs font-mono text-white/70 space-y-1">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-white/50 font-semibold text-[10px] uppercase tracking-wider">
          Debug
        </span>
        <button
          onClick={() => setVisible(false)}
          className="text-white/40 hover:text-white/80 text-[10px] px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 transition-colors"
        >
          Hide
        </button>
      </div>
      <div className="space-y-0.5">
        {debugInfo.error ? (
          <div className="text-red-400">Error: {debugInfo.error}</div>
        ) : (
          <>
            <div>
              Hands: <span className="text-white/90">{debugInfo.numHands}</span>
            </div>
            <div>
              Using:{' '}
              <span className="text-white/90">{debugInfo.hand} hand</span>
            </div>
            <div>
              Hovered:{' '}
              <span className="text-white/90">{debugInfo.hoveredKey}</span>
            </div>
            <div>
              Flick dist:{' '}
              <span className="text-white/90">{debugInfo.flickDist}</span>
            </div>
            <div>
              Flick:{' '}
              <span className="text-white/90">
                {debugInfo.flickActive ? 'YES' : 'no'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
