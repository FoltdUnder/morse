import type {RadarConfig, RadarDrawEnv} from "../models";
import {ROTATION_SPEED} from "../constants";
import {clamp} from "./basic.helper.ts";

export const defaultRadarConfig: RadarConfig = {
    rotationSeconds: ROTATION_SPEED,
    fadeAlpha: 0.1,
    rings: 4,
    tickCount: 8,
    sweepSpreadRad: 0.22, // ~12°
    sectorLetters: "ABCDEFGH",
};

export function setupCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    const resize = () => {
        const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
        const rect = canvas.getBoundingClientRect();
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    return resize;
}

export function createIntensityModulator() {
    let target = 1;
    let current = 1;
    let nextAt = performance.now();

    return {
        update(now: number, dt: number) {
            if (now >= nextAt) {
                const jitter = Math.random() * 0.10 - 0.05; // ±5%
                target = 1 + jitter;
                nextAt = now + 250 + Math.random() * 250; // 2–4x/sec
            }
            current += (target - current) * (1 - Math.pow(0.001, dt));
            return clamp(0.85, current, 1.15);
        },
    };
}

export function beginRadarClip(env: RadarDrawEnv) {
    const { ctx, w, h, r } = env;
    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
    ctx.clip();
}

export function endRadarClip(env: RadarDrawEnv) {
    env.ctx.restore();
}

export function drawPhosphorFade(env: RadarDrawEnv, fadeAlpha: number) {
    const { ctx, w, h } = env;
    ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
    ctx.fillRect(0, 0, w, h);
}

export function drawBackgroundGlow(env: RadarDrawEnv) {
    const { ctx, w, h, r } = env;
    const g = ctx.createRadialGradient(w / 2, h / 2, r * 0.1, w / 2, h / 2, r);
    g.addColorStop(0, "rgba(0,255,102,0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
}

export function drawGrid(env: RadarDrawEnv, rings: number, tickCount: number) {
    const { ctx, w, h, r } = env;
    ctx.save();
    ctx.translate(w / 2, h / 2);

    ctx.strokeStyle = "rgba(0,255,102,0.18)";
    ctx.lineWidth = 1;

    for (let i = 1; i <= rings; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, (r * i) / rings, 0, Math.PI * 2);
        ctx.stroke();
    }

    for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 - Math.PI / 2; // align with labels: A at top
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;

        // slightly emphasize the “cardinal” spokes (every tickCount/4)
        const isMajor = (i % (tickCount / 4)) === 0; // works nicely for 8, 12
        ctx.strokeStyle = isMajor
            ? "rgba(0,255,102,0.20)"
            : "rgba(0,255,102,0.10)";

        ctx.lineWidth = isMajor ? 1.5 : 1;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawSectorLettersInSectors(
    env: RadarDrawEnv,
    tickCount: number,
    letters = "ABCDEFGH",
    radiusFactor = 0.95, // how deep inside the radar
) {
    const { ctx, w, h, r } = env;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    const rr = r * radiusFactor;
    const sectorSize = (Math.PI * 2) / tickCount;

    ctx.font = "14px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < tickCount; i++) {
        // center of the sector, aligned with your grid spokes (first letter at top)
        const mid = i * sectorSize + sectorSize / 2 - Math.PI / 2;

        const x = Math.cos(mid) * rr;
        const y = Math.sin(mid) * rr;

        const ch = letters[i] ?? "?";

        // text with soft glow
        ctx.shadowColor = "rgba(0,255,102,0.45)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "rgba(180,255,210,0.75)";
        ctx.fillText(ch, x, y);
    }

    ctx.restore();
}

export function drawSweep(env: RadarDrawEnv, angle: number, intensity: number, spreadRad: number) {
    const { ctx, w, h, r } = env;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    const wedgeAlpha = 0.22 * intensity;
    const bloomAlpha = 0.18 * intensity;
    const lineAlpha = 0.55 * intensity;

    const grad = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r);
    grad.addColorStop(0, `rgba(140,255,170,${wedgeAlpha})`);
    grad.addColorStop(1, "rgba(0,255,102,0)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, angle - spreadRad, angle);
    ctx.closePath();
    ctx.fill();

    // bloom line (soft)
    ctx.strokeStyle = `rgba(120,255,170,${bloomAlpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    ctx.stroke();

    // sharp line (existing)
    ctx.strokeStyle = `rgba(170,255,200,${lineAlpha})`;
    ctx.lineWidth = 2;

    ctx.restore();
}

export function drawRingNumbers(
    env: RadarDrawEnv,
    rings: number,
    ringLabels: (string | number)[] = Array.from({ length: rings }, (_, i) => i + 1),
) {
    const { ctx, w, h, r } = env;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // fixed angle on the ring (bottom-left). Always inside the radar circle.
    const theta = 0; // 0°

    for (let i = 1; i <= rings; i++) {
        const rr = (r * i) / rings;
        const x = Math.cos(theta) * rr - 10;
        const y = Math.sin(theta) * rr + 10;

        const label = ringLabels[i - 1] ?? i;
        const text = String(label);

        // text
        ctx.shadowColor = "rgba(0,255,102,0.35)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "rgba(180,255,210,0.70)";
        ctx.fillText(text, x, y);
    }

    ctx.restore();
}

export function drawNoiseOverlay(env: RadarDrawEnv, opacity = 0.05) {
    const { ctx, w, h } = env;
    const noise = createNoiseTexture();

    if (!noise) return;

    ctx.save();
    ctx.globalAlpha = opacity;
    // subtle green tint by blending mode
    ctx.globalCompositeOperation = "soft-light";

    const pattern = ctx.createPattern(noise, "repeat");
    if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
}

export function createNoiseTexture(size = 128) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    return canvas;
}
