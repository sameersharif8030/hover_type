import { SMOOTHING_ALPHA } from './constants';

export function smoothPosition(current, previous) {
  if (previous === null) return { x: current.x, y: current.y };
  return {
    x: SMOOTHING_ALPHA * current.x + (1 - SMOOTHING_ALPHA) * previous.x,
    y: SMOOTHING_ALPHA * current.y + (1 - SMOOTHING_ALPHA) * previous.y,
  };
}
