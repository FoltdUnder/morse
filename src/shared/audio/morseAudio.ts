import {AUDIO_INPUT_VOLUME} from "@/features/game";

let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;

const TONE_FREQUENCY = 600; // classic Morse tone Hz
const AUDIO_FADE_TIME = 0.05;


export function startTone() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }

    if (!audioCtx || oscillator) return;

    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = TONE_FREQUENCY;

    const now = audioCtx.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(AUDIO_INPUT_VOLUME, now + AUDIO_FADE_TIME);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
}

export function stopTone() {
    if (!oscillator || !audioCtx) return;

    const now = audioCtx.currentTime;
    gainNode?.gain.linearRampToValueAtTime(0, now + AUDIO_FADE_TIME);
    oscillator?.stop(now + 0.02);
    oscillator.disconnect();

    oscillator = null;
    gainNode = null;
}