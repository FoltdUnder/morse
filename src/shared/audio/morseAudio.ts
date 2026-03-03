let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;

const TONE_FREQUENCY = 600; // classic Morse tone Hz

function ensureContext() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
}

export function startTone() {
    ensureContext();

    if (!audioCtx || oscillator) return;

    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = TONE_FREQUENCY;

    gainNode.gain.value = 0.05; // volume

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
}

export function stopTone() {
    if (!oscillator) return;

    oscillator.stop();
    oscillator.disconnect();

    oscillator = null;
    gainNode = null;
}