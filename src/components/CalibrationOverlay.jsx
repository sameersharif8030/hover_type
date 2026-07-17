export default function CalibrationOverlay({ progress }) {
  const pct = Math.min(Math.round(progress * 100), 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 p-8 max-w-sm w-full mx-4 text-center shadow-2xl">
        <div className="text-5xl mb-4">✋</div>
        <h2 className="text-xl font-semibold text-white mb-2">
          Calibrating...
        </h2>
        <p className="text-white/60 text-sm leading-relaxed mb-6">
          Hold your <span className="text-blue-400 font-medium">right hand</span>{' '}
          at a comfortable typing height
          <br />
          and keep still for a few seconds.
        </p>

        <div className="w-full bg-white/10 rounded-full h-2 mb-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-green-400 h-2 rounded-full transition-all duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-white/40 text-xs">{pct}%</p>

        <p className="text-white/30 text-xs mt-6">
          The keyboard will appear where your hand is.
        </p>
      </div>
    </div>
  );
}
