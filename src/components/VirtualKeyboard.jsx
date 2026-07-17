import { forwardRef } from 'react';
import { KEYBOARD_ROWS } from '../lib/keyboardLayout';

const VirtualKeyboard = forwardRef(
  ({ hoveredKey, clickedKey, onKeyClick, style }, ref) => {
    return (
      <div
        ref={ref}
        style={style}
        className="absolute left-1/2 -translate-x-1/2 w-full max-w-4xl px-3 select-none"
      >
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-3 md:p-5 border border-white/10 shadow-2xl">
          {KEYBOARD_ROWS.map((row, ri) => (
            <div
              key={ri}
              className="flex justify-center gap-1.5 md:gap-2 mb-1.5 md:mb-2 last:mb-0"
            >
              {row.map((key) => {
                const isHovered = hoveredKey === key.id;
                const isClicked = clickedKey === key.id;
                const isSpace = key.id === ' ';
                const isBackspace = key.id === 'Backspace';

                let widthClass = 'flex-1 max-w-[72px] min-w-[36px]';
                if (isSpace) widthClass = 'flex-[4] max-w-[320px] min-w-[120px]';
                if (isBackspace) widthClass = 'flex-[1.8] max-w-[110px] min-w-[54px]';

                return (
                  <button
                    key={key.id}
                    data-key={key.id}
                    onClick={() => onKeyClick?.(key.id)}
                    className={`
                      ${widthClass}
                      h-16 md:h-20
                      rounded-xl
                      text-sm md:text-lg font-semibold
                      transition-all duration-100
                      border border-white/10
                      flex items-center justify-center
                      ${
                        isHovered
                          ? 'bg-blue-500/40 border-blue-400/60 shadow-lg shadow-blue-500/30 scale-105 animate-pulse-glow'
                          : 'bg-white/10 hover:bg-white/15 active:bg-white/20'
                      }
                      ${
                        isClicked
                          ? '!bg-green-500/40 !border-green-400/60 animate-key-flash'
                          : ''
                      }
                      ${isSpace ? 'text-xs tracking-widest text-white/60' : 'text-white/90'}
                    `}
                  >
                    {key.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }
);

VirtualKeyboard.displayName = 'VirtualKeyboard';
export default VirtualKeyboard;
