# AirType — Webcam Gesture Keyboard

Type using hand gestures via your webcam. Right hand hovers over an on‑screen keyboard, left hand pinches to click.

## 🎨 Visual Overhaul – Holographic Keyboard

We've given the project a fresh, eye‑catching look:

- A **holographic gradient background** that animates continuously.
- A **stylised on‑screen keyboard** with semi‑transparent keys that glow on hover.
- The keyboard layout is defined in `index.html` and styled via `public/hologram.css`.
- Feel free to tweak the colours or key shapes in the CSS file.

### Screenshot

![Hover Type – Holographic Keyboard](https://github.com/sameersharif8030/hover_type/raw/master/public/screenshot.svg)

## Setup

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`), grant camera access.

## Build

```bash
npm run build   # outputs to dist/
npm run preview # preview the production build
```

## How it works

- Webcam feed streams into MediaPipe's `HandLandmarker` (WASM, fully client‑side).
- Right hand's index fingertip maps to screen coordinates above the virtual keyboard → determines hovered key.
- Left hand pinch (thumb + index tip touching) triggers a key press.
- Smoothing via exponential moving average prevents jitter.

## Calibration

Tunable constants in `src/lib/constants.js`:

| Constant | Default | Purpose |
|---|---|---|
| `PINCH_THRESHOLD` | 0.045 | Normalized distance for pinch detection |
| `PINCH_DEBOUNCE_MS` | 150 | Min ms between two presses |
| `SMOOTHING_ALPHA` | 0.5 | EMA weight (higher = more responsive) |
| `DETECT_EVERY_N_FRAMES` | 2 | Run detection every Nth frame |
| `POINTER_HAND` | "Right" | Hand used for hovering |
| `CLICK_HAND` | "Left" | Hand used for pinching |

Adjust `PINCH_THRESHOLD` up if pinches register too easily, down if they're too hard to trigger. Increase `SMOOTHING_ALPHA` for snappier cursor response.

## Tech

- Vite + React
- `@mediapipe/tasks-vision` for hand tracking
- Custom holographic CSS (`public/hologram.css`)
- Optional Tailwind for other utilities

---

**Enjoy the futuristic typing experience!**