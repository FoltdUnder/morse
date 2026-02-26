import type { RadarConfig, RadarDrawEnv } from "../models";
import { ROTATION_SPEED } from "../constants";
import { clamp } from "./basic.helper.ts";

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

    // rings
    ctx.strokeStyle = "rgba(0,255,102,0.18)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= rings; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, (r * i) / rings, 0, Math.PI * 2);
        ctx.stroke();
    }

    // sector spokes
    for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;

        const isMajor = tickCount % 4 === 0 ? (i % (tickCount / 4)) === 0 : false;
        ctx.strokeStyle = isMajor ? "rgba(0,255,102,0.20)" : "rgba(0,255,102,0.10)";
        ctx.lineWidth = isMajor ? 1.5 : 1;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawRingNumbers(
    env: RadarDrawEnv,
    rings: number,
    ringLabels: (string | number)[] = Array.from({ length: rings }, (_, i) => i + 1)
) {
    const { ctx, w, h, r } = env;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    ctx.font = "14px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // small offset so text sits near each ring line
    const theta = 0;

    for (let i = 1; i <= rings; i++) {
        const rr = (r * i) / rings;
        const x = Math.cos(theta) * rr - 10;
        const y = Math.sin(theta) * rr + 10;

        const label = ringLabels[i - 1] ?? i;
        const text = String(label);

        ctx.shadowColor = "rgba(0,255,102,0.35)";
        ctx.shadowBlur = 6;
        ctx.fillStyle = "rgba(180,255,210,0.70)";
        ctx.fillText(text, x, y);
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

    // bloom line
    ctx.strokeStyle = `rgba(120,255,170,${bloomAlpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    ctx.stroke();

    // sharp line
    ctx.strokeStyle = `rgba(170,255,200,${lineAlpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    ctx.stroke();

    ctx.restore();
}

export function drawNoiseOverlay(env: RadarDrawEnv, opacity = 0.05) {
    const { ctx, w, h } = env;
    const noise = createNoiseTexture();
    if (!noise) return;

    ctx.save();
    ctx.globalAlpha = opacity;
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

export function cellToCoord(sectorIndex: number, ring: number, letters = "ABCDEFGH") {
    return `${letters[sectorIndex] ?? "?"}${ring}`;
}

export function cellToPolar(
    sectorIndex: number,
    ring: number,
    envR: number,
    rings: number,
    tickCount: number
) {
    const sectorSize = (Math.PI * 2) / tickCount;

    // center of sector; A at top
    const angle = sectorIndex * sectorSize + sectorSize / 2 - Math.PI / 2;

    // center of ring band
    const band = envR / rings;
    const radius = (ring - 0.5) * band;

    return { angle, radius };
}

function angleDiff(a: number, b: number) {
    const d = ((a - b + Math.PI) % (Math.PI * 2)) - Math.PI;
    return Math.abs(d);
}

export function isSweepHit(targetAngle: number, sweepAngle: number, spread: number) {
    return angleDiff(sweepAngle, targetAngle) <= spread;
}

export function drawLockedContact(
    env: RadarDrawEnv,
    contact: { angle: number; radius: number },
    flash: number // 0..1
) {
    const { ctx, w, h } = env;

    const x = Math.cos(contact.angle) * contact.radius;
    const y = Math.sin(contact.angle) * contact.radius;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    // --- base (bigger) dot ---
    ctx.fillStyle = "rgba(180,255,210,0.65)";
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2); // bigger than before
    ctx.fill();

    // --- afterglow / phosphor bloom on sweep hit ---
    if (flash > 0) {
        const t = flash;

        // soft bloom
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = `rgba(140,255,170,${0.18 * t})`;
        ctx.beginPath();
        ctx.arc(x, y, 10 + (1 - t) * 18, 0, Math.PI * 2);
        ctx.fill();

        // expanding ring
        ctx.strokeStyle = `rgba(140,255,170,${0.40 * t})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, 8 + (1 - t) * 20, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalCompositeOperation = "source-over";
    }

    ctx.restore();
}

// feedback overlays
export function drawGreenPulseOverlay(env: RadarDrawEnv, t: number) {
    if (t <= 0) return;
    const { ctx, w, h } = env;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = `rgba(0,255,102,${0.04 * t})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
}

export function drawRedFlickerOverlay(env: RadarDrawEnv, t: number) {
    if (t <= 0) return;
    const { ctx, w, h } = env;

    const flick = (0.25 + Math.random() * 0.75) * t;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = `rgba(255,60,60,${0.06 * flick})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
}