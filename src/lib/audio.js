import { CLICK_AUDIO_FREQ, CLICK_AUDIO_DURATION } from './constants';

let audioCtx = null;

export function playClick() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.value = CLICK_AUDIO_FREQ;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + CLICK_AUDIO_DURATION);
  osc.start();
  osc.stop(audioCtx.currentTime + CLICK_AUDIO_DURATION);
}
