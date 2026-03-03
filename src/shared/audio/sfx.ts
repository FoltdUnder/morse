import {AUDIO_SHIP_FOUND_VOLUME} from "@/features/game";

let audioCtx: AudioContext | null = null;

export function playSweepTick() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }

    const now = audioCtx.currentTime;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(900, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(AUDIO_SHIP_FOUND_VOLUME, now + 0.004);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.03);

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.04);
}