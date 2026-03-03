import {AUDIO_AMBIENCE_VOLUME} from "@/features/game";

let audioCtx: AudioContext | null = null;
let noiseSrc: AudioBufferSourceNode | null = null;
let gain: GainNode | null = null;
let filter: BiquadFilterNode | null = null;

const AUDIO_NOISE_BUFFER_DURATION = 2;
const AUDIO_WAVE_AMOUNT = 0.005;


export function startAmbience() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }

    if (!audioCtx || noiseSrc) return;

    // 2 sec noise buffer, looped
    const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * AUDIO_NOISE_BUFFER_DURATION, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
    }

    noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;   // soften hiss
    filter.Q.value = 0.3;

    gain = audioCtx.createGain();
    gain.gain.value = AUDIO_AMBIENCE_VOLUME; // VERY low

    noiseSrc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    noiseSrc.start();

    // tiny “breathing” effect
    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(AUDIO_AMBIENCE_VOLUME - AUDIO_WAVE_AMOUNT, now);
    gain.gain.linearRampToValueAtTime(AUDIO_AMBIENCE_VOLUME + AUDIO_WAVE_AMOUNT, now + 4);
    gain.gain.linearRampToValueAtTime(AUDIO_AMBIENCE_VOLUME - AUDIO_WAVE_AMOUNT, now + 8);
}

export function stopAmbience() {
    noiseSrc?.stop();
    noiseSrc?.disconnect();
    noiseSrc = null;
    gain = null;
    filter = null;
}
