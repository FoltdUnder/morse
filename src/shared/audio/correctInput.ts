let audioCtx: AudioContext | null = null;

export function playCorrectInputSound() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    const now = audioCtx.currentTime;

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.06, now + 0.006);
    gainNode.gain.exponentialRampToValueAtTime(0.0006, now + 0.14);
    gainNode.connect(audioCtx.destination);

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1200, now);
    bp.Q.setValueAtTime(7, now);
    bp.connect(gainNode);

    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1050, now);
    osc.frequency.exponentialRampToValueAtTime(1550, now + 0.07); // quick chirp up
    osc.connect(bp);

    osc.start(now);
    osc.stop(now + 0.15);
}