export default function TextOutput({ text }) {
  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-6">
      <div className="bg-black/80 backdrop-blur-md rounded-xl border border-white/10 p-5 md:p-8 min-h-[100px] shadow-lg">
        <div className="flex items-center gap-1 flex-wrap">
          {text.split('').map((char, i) => (
            <span
              key={i}
              className="text-2xl md:text-4xl font-mono text-white/95"
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
          <span className="inline-block w-[3px] h-7 md:h-9 bg-blue-400 animate-blink ml-1" />
        </div>
        {text.length === 0 && (
          <span className="text-white/30 font-mono text-lg md:text-xl">
            Type by pointing and flicking your thumb...
          </span>
        )}
      </div>
    </div>
  );
}
