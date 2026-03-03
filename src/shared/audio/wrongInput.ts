import {AUDIO_WRONG_INPUT_VOLUME} from "@/features/game";

let audioCtx: AudioContext | null = null;

const BUFFER_DURATION = 0.12;

export function playWrongInputSound() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    const now = audioCtx.currentTime;

    // noise burst
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * BUFFER_DURATION, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1);
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buffer;

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(260, now);
    bp.Q.setValueAtTime(6, now);

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(AUDIO_WRONG_INPUT_VOLUME, now + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.12);

    src.connect(bp);
    bp.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    src.start(now);
    src.stop(now + 0.12);
}