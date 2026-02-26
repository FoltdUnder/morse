import { useEffect, useRef } from "react";
import "./RadarCanvas.less";
import {
    createIntensityModulator,
    defaultRadarConfig,
    beginRadarClip,
    endRadarClip,
    drawBackgroundGlow,
    drawGrid,
    drawPhosphorFade,
    drawSweep,
    setupCanvas,
    drawNoiseOverlay,
    drawShipBlipAfterglow,
    drawSectorLettersInSectors,
    drawRingNumbers,
} from "./helpers";
import type {RadarDrawEnv, RadarProps} from "./models";


export function RadarCanvas({shipRef, sweepAngleRef}: RadarProps) {
    const ref = useRef<HTMLCanvasElement | null>(null);

    const blipRef = useRef({
        intensity: 0,
        lastNow: 0,
        isTouched: false,
        shipId: null,
    });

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

            angle += sweepSpeed * dt;
            sweepAngleRef.current = angle;


            drawPhosphorFade(env, cfg.fadeAlpha);
            drawBackgroundGlow(env);
            beginRadarClip(env);
            drawGrid(env, cfg.rings, cfg.tickCount);
            drawSweep(env, angle, intensity.update(now, dt), cfg.sweepSpreadRad);

            if (shipRef?.current) {
                drawShipBlipAfterglow(env, shipRef.current, angle, cfg.sweepSpreadRad, now, blipRef.current);
            }
            drawSectorLettersInSectors(env, cfg.tickCount, cfg.sectorLetters);
            drawRingNumbers(env,cfg.rings);

            drawNoiseOverlay(env);

            endRadarClip(env);

            raf = requestAnimationFrame(loop);
        };

        // one-time clear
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