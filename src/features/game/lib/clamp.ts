export function clamp(min: number, v: number, max: number) {
    return Math.max(min, Math.min(v, max));
}
