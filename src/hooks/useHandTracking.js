import { useEffect, useRef, useState } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import {
  PINCH_DEBOUNCE_MS,
  DETECT_EVERY_N_FRAMES,
  CALIBRATION_DURATION_MS,
  CALIBRATION_SAMPLE_INTERVAL,
  KEYBOARD_HEIGHT_ESTIMATE,
  KEYBOARD_MIN_TOP,
} from '../lib/constants';
import { smoothPosition } from '../lib/smoothing';
import { isFlick, getFlickDistance } from '../lib/pinchDetector';
import { getKeyAtPoint } from '../lib/keyboardLayout';

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';
const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

const FINGERTIPS = [4, 8, 12, 16, 20];

function drawHandSkeleton(canvas, video, allLandmarks, handednessResults) {
  const ctx = canvas.getContext('2d');
  const vr = video.getBoundingClientRect();

  canvas.width = vr.width;
  canvas.height = vr.height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!allLandmarks || allLandmarks.length === 0) return;

  for (let h = 0; h < allLandmarks.length; h++) {
    const lm = allLandmarks[h];
    const handedness = handednessResults?.[h]?.[0]?.categoryName || '';
    const color = handedness === 'Right' ? '#3B82F6' : '#22C55E';

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;

    for (const [i, j] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(
        (1 - lm[i].x) * canvas.width,
        lm[i].y * canvas.height
      );
      ctx.lineTo(
        (1 - lm[j].x) * canvas.width,
        lm[j].y * canvas.height
      );
      ctx.stroke();
    }

    for (let i = 0; i < lm.length; i++) {
      const x = (1 - lm[i].x) * canvas.width;
      const y = lm[i].y * canvas.height;

      if (FINGERTIPS.includes(i)) {
        const size = 10;
        ctx.fillStyle = color;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - size / 2, y - size / 2, size, size);
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
  }
}

export function useHandTracking(videoRef, keyboardRef, landmarkCanvasRef) {
  const [hoveredKey, setHoveredKey] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});
  const [calibrated, setCalibrated] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [keyboardTop, setKeyboardTop] = useState(null);

  const onPinchRef = useRef(null);
  const handLandmarkerRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastFlickTimeRef = useRef(0);
  const smoothedRef = useRef(null);
  const prevFlickingRef = useRef(false);
  const frameCountRef = useRef(0);
  const prevHoveredKeyRef = useRef(null);
  const calibratedRef = useRef(false);
  const calibrationSamplesRef = useRef([]);
  const calibrationStartRef = useRef(null);
  const lastCalibrationSampleRef = useRef(0);

  const setOnPinch = (fn) => {
    onPinchRef.current = fn;
  };

  useEffect(() => {
    let running = true;

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        });
        if (!running || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        await new Promise((resolve) => {
          const check = () => {
            if (videoRef.current?.videoWidth > 0) resolve();
            else requestAnimationFrame(check);
          };
          check();
        });

        const vision = await FilesetResolver.forVisionTasks(WASM_URL);
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        if (!running) {
          handLandmarker.close();
          return;
        }
        handLandmarkerRef.current = handLandmarker;

        let debugFrameCount = 0;

        function detect() {
          if (!running) return;
          animFrameRef.current = requestAnimationFrame(detect);

          const video = videoRef.current;
          const keyboardEl = keyboardRef.current;
          const canvas = landmarkCanvasRef?.current;
          const hl = handLandmarkerRef.current;
          if (!video || !hl) return;

          frameCountRef.current++;
          if (frameCountRef.current % DETECT_EVERY_N_FRAMES !== 0) return;

          const results = hl.detectForVideo(video, performance.now());

          const allLandmarks = results.landmarks || [];
          let handLandmarks = null;
          let handLabel = '';

          if (allLandmarks.length > 0) {
            for (let i = 0; i < allLandmarks.length; i++) {
              const h = results.handedness?.[i]?.[0]?.categoryName || '';
              if (h === 'Right') {
                handLandmarks = allLandmarks[i];
                handLabel = 'Right';
                break;
              }
            }
            if (!handLandmarks) {
              handLandmarks = allLandmarks[0];
              handLabel = results.handedness?.[0]?.[0]?.categoryName || 'Unknown';
            }
          }

          if (canvas) {
            drawHandSkeleton(canvas, video, allLandmarks, results.handedness);
          }

          const now = Date.now();

          if (!calibratedRef.current) {
            if (!calibrationStartRef.current) {
              calibrationStartRef.current = now;
            }
            const elapsed = now - calibrationStartRef.current;
            const progress = Math.min(elapsed / CALIBRATION_DURATION_MS, 1);
            setCalibrationProgress(progress);

            if (
              handLandmarks &&
              now - lastCalibrationSampleRef.current >= CALIBRATION_SAMPLE_INTERVAL
            ) {
              lastCalibrationSampleRef.current = now;
              const tip = handLandmarks[8];
              const vr = video.getBoundingClientRect();
              calibrationSamplesRef.current.push(vr.top + tip.y * vr.height);
            }

            if (
              elapsed >= CALIBRATION_DURATION_MS ||
              (!handLandmarks && elapsed > CALIBRATION_DURATION_MS * 2)
            ) {
              const samples = calibrationSamplesRef.current;
              const valid = samples.filter(
                (y) => y > 0 && y < window.innerHeight
              );
              let top;
              if (valid.length > 5) {
                const avgY =
                  valid.reduce((a, b) => a + b, 0) / valid.length;
                const minTop = KEYBOARD_MIN_TOP;
                const maxTop = window.innerHeight - KEYBOARD_HEIGHT_ESTIMATE - 20;
                top = Math.min(
                  maxTop,
                  Math.max(minTop, avgY - KEYBOARD_HEIGHT_ESTIMATE / 2)
                );
              } else {
                top = window.innerHeight - KEYBOARD_HEIGHT_ESTIMATE - 40;
              }
              setKeyboardTop(top);
              calibratedRef.current = true;
              setCalibrated(true);
            }
          }

          let key = null;
          if (handLandmarks && keyboardEl) {
            const tip = handLandmarks[8];
            const vr = video.getBoundingClientRect();
            const raw = {
              x: vr.left + (1 - tip.x) * vr.width,
              y: vr.top + tip.y * vr.height,
            };
            const smoothed = smoothPosition(raw, smoothedRef.current);
            smoothedRef.current = smoothed;

            key = getKeyAtPoint(keyboardEl, smoothed.x, smoothed.y);
          }

          let flickNow = false;
          if (handLandmarks) {
            flickNow = isFlick(handLandmarks);
          }

          if (key !== prevHoveredKeyRef.current) {
            setHoveredKey(key);
            prevHoveredKeyRef.current = key;
          }

          if (
            flickNow &&
            !prevFlickingRef.current &&
            now - lastFlickTimeRef.current > PINCH_DEBOUNCE_MS
          ) {
            lastFlickTimeRef.current = now;
            if (onPinchRef.current && key) {
              onPinchRef.current(key);
            }
          }

          prevFlickingRef.current = flickNow;

          debugFrameCount++;
          if (debugFrameCount % 20 === 0) {
            const flickDist =
              handLandmarks
                ? getFlickDistance(handLandmarks).toFixed(4)
                : '-';
            setDebugInfo({
              hand: handLabel || 'none',
              flickDist,
              hoveredKey: key || 'none',
              flickActive: flickNow,
              numHands: allLandmarks.length,
              calibrated: calibratedRef.current,
            });
          }
        }

        animFrameRef.current = requestAnimationFrame(detect);
      } catch (err) {
        console.error('Hand tracking init failed:', err);
        setDebugInfo((d) => ({ ...d, error: err.message }));
      }
    }

    init();

    return () => {
      running = false;
      cancelAnimationFrame(animFrameRef.current);
      handLandmarkerRef.current?.close();
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    hoveredKey,
    debugInfo,
    setOnPinch,
    calibrated,
    calibrationProgress,
    keyboardTop,
  };
}
