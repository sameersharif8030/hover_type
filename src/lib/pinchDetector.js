import { FLICK_THRESHOLD } from './constants';

export function getFlickDistance(landmarks) {
  if (!landmarks || landmarks.length < 6) return Infinity;
  const dx = landmarks[4].x - landmarks[5].x;
  const dy = landmarks[4].y - landmarks[5].y;
  const dz = landmarks[4].z - landmarks[5].z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function isFlick(landmarks) {
  return getFlickDistance(landmarks) < FLICK_THRESHOLD;
}
