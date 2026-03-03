import { useEffect, useRef } from "react";
import "./RadarCanvas.less";
import type {RadarProps} from "./types.ts";
import {
    beginRadarClip,
    cellToCoord,
    cellToPolar,
    createIntensityModulator,
    defaultRadarConfig, drawBackgroundGlow,
    drawGreenPulseOverlay, drawGrid, drawLockedContact, drawNoiseOverlay, drawPhosphorFade,
    drawRedFlickerOverlay, drawRingNumbers, drawSweep, endRadarClip,
    isSweepHit,
    setupCanvas
} from "../../lib";
import type {RadarDrawEnv} from "@/features/game";
import {playSweepTick} from "@/shared/audio";


export function RadarCanvas({shipRef, sweepAngleRef, lockedRef, targetRef, greenPulseRef, redFlickerRef}: RadarProps) {
    const ref = useRef<HTMLCanvasElement | null>(null);
    const hitEdgeRef = useRef(false); // rising-edge detector
    const contactFlashRef = useRef(0); // 0..1

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const resize = setupCanvas(canvas, ctx);
        const intensity = createIntensityModulator();
        const cfg = defaultRadarConfig;

        const sweepSpeed = (Math.PI * 2) / cfg.rotationSeconds;
        let angle = -Math.PI / 2;

        let raf = 0;
        let last = performance.now();

        const loop = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            const r = Math.min(w, h) * 0.5;

            const env: RadarDrawEnv = { ctx, w, h, r };

            // decay feedback refs
            greenPulseRef.current = Math.max(0, greenPulseRef.current - dt * 3);
            redFlickerRef.current = Math.max(0, redFlickerRef.current - dt * 8);

            angle += sweepSpeed * dt;
            // normalize sweep angle
            if (angle > Math.PI * 2) {
                angle -= Math.PI * 2;
            }
            sweepAngleRef.current = angle;

            // ship lives in a cell; compute its polar position for sweep-hit test
            const ship = shipRef!.current;
            const shipPolar = cellToPolar(ship.sectorIndex, ship.ring, r, cfg.rings, cfg.tickCount);

            const hit = isSweepHit(shipPolar.angle, angle, cfg.sweepSpreadRad);

            if (hit && !hitEdgeRef.current) {
                playSweepTick();
            }

            // lock contact on sweep hit (once), only if nothing locked currently
            if (hit && !hitEdgeRef.current && !lockedRef.current) {
                const coord = cellToCoord(ship.sectorIndex, ship.ring, cfg.sectorLetters);
                lockedRef.current = {
                    sectorIndex: ship.sectorIndex,
                    ring: ship.ring,
                    angle: shipPolar.angle,
                    radius: shipPolar.radius,
                    coord,
                };
                targetRef.current = coord;
            }
            hitEdgeRef.current = hit;

            // decay the flash
            contactFlashRef.current = Math.max(0, contactFlashRef.current - dt * 2);

            // if sweep passes over the ship cell, recharge flash
            if (hit) {
                contactFlashRef.current = 1;
            }

            // draw
            drawPhosphorFade(env, cfg.fadeAlpha);
            drawBackgroundGlow(env);

            beginRadarClip(env);

            drawGrid(env, cfg.rings, cfg.tickCount);

            const baseIntensity = intensity.update(now, dt);
            const pulseBoost = 1 + 0.25 * greenPulseRef.current;
            drawSweep(env, angle, baseIntensity * pulseBoost, cfg.sweepSpreadRad);

            if (lockedRef.current) {
                drawLockedContact(env, lockedRef.current, contactFlashRef.current);
            }

            drawRingNumbers(env, cfg.rings);

            // feedback overlays
            drawGreenPulseOverlay(env, greenPulseRef.current);
            drawRedFlickerOverlay(env, redFlickerRef.current);

            drawNoiseOverlay(env);

            endRadarClip(env);

            raf = requestAnimationFrame(loop);
        };

        // initial clear
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

        raf = requestAnimationFrame(loop);
        window.addEventListener("resize", resize);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return <canvas className="radar-canvas" ref={ref} />;
}