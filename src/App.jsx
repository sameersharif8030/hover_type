import { useRef, useState, useCallback, useEffect } from 'react';
import WebcamFeed from './components/WebcamFeed';
import VirtualKeyboard from './components/VirtualKeyboard';
import TextOutput from './components/TextOutput';
import DebugPanel from './components/DebugPanel';
import CalibrationOverlay from './components/CalibrationOverlay';
import { useHandTracking } from './hooks/useHandTracking';
import { playClick } from './lib/audio';

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const keyboardRef = useRef(null);
  const [text, setText] = useState('');
  const [flashedKey, setFlashedKey] = useState(null);

  const {
    hoveredKey,
    debugInfo,
    setOnPinch,
    calibrated,
    calibrationProgress,
    keyboardTop,
  } = useHandTracking(videoRef, keyboardRef, canvasRef);

  const handlePinch = useCallback((key) => {
    if (key === 'Backspace') {
      setText((t) => t.slice(0, -1));
    } else {
      setText((t) => t + key);
    }
    playClick();
    setFlashedKey(key);
    setTimeout(() => setFlashedKey(null), 200);
  }, []);

  useEffect(() => {
    setOnPinch(handlePinch);
  }, [setOnPinch, handlePinch]);

  const handleKeyClick = (key) => {
    handlePinch(key);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950">
      <WebcamFeed videoRef={videoRef} canvasRef={canvasRef} />

      <div className="absolute inset-0 z-10 flex flex-col items-center pt-4 md:pt-8">
        <TextOutput text={text} />

        {keyboardTop !== null && (
          <VirtualKeyboard
            ref={keyboardRef}
            hoveredKey={hoveredKey}
            clickedKey={flashedKey}
            onKeyClick={handleKeyClick}
            style={{ top: keyboardTop }}
          />
        )}
      </div>

      {!calibrated && <CalibrationOverlay progress={calibrationProgress} />}

      <DebugPanel debugInfo={debugInfo} />
    </div>
  );
}
