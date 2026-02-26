import { SHIP_SPEED, SPAWN_RADIUS } from '../constants';
import type {BlipState, Ship} from '../models';
import type {RadarDrawEnv} from "./radar-renderer.helper.ts";

export function makeId(): string {
    return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function spawnShip(): Ship {
    const angle = Math.random() * Math.PI * 2;
    return {
        id: makeId(),
        angle,
        radius: SPAWN_RADIUS,
        speed: SHIP_SPEED,
    };
}

export function drawLives(env: RadarDrawEnv, lives: number) {
    const { ctx } = env;
    ctx.save();
    ctx.font = "14px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
    ctx.fillText(`Lives: ${lives}`, 16, 24);
    ctx.restore();
}

function angleDiff(a: number, b: number) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
}

export function drawShipBlipAfterglow(
    env: RadarDrawEnv,
    ship: { id: string; angle: number; radius: number },
    sweepAngle: number,
    sweepSpreadRad: number,
    now: number,
    blip: BlipState
) {
    // reset on new ship (respawn)
    if (blip.shipId !== ship.id) {
        blip.shipId = ship.id;
        blip.intensity = 0;
        blip.isTouched = false;
        blip.lastNow = 0;
    }

    if (blip.lastNow === 0) blip.lastNow = now;

    const dt = Math.min(0.05, (now - blip.lastNow) / 1000);
    blip.lastNow = now;

    // phosphor-like decay
    const HALF_LIFE = 0.5;
    blip.intensity *= Math.pow(0.5, dt / HALF_LIFE);

    // touch detection (tight window so it doesn't "stick")
    const d = angleDiff(ship.angle, sweepAngle);
    const touchWindow = sweepSpreadRad * 0.6;
    const isTouching = d <= touchWindow;

    // edge-trigger ping once per pass
    if (isTouching && !blip.isTouched) {
        blip.intensity = 1;
    }
    blip.isTouched = isTouching;

    if (blip.intensity <= 0.02) return;

    const { ctx, w, h, r } = env;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const distPx = Math.min(ship.radius, 0.98) * r;
    const x = cx + Math.cos(ship.angle) * distPx;
    const y = cy + Math.sin(ship.angle) * distPx;

    ctx.save();
    // override any compositing state other funcs might leave behind
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = blip.intensity;
    ctx.fillStyle = "rgba(0,255,140,1)";
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}