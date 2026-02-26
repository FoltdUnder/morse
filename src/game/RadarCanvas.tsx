import { useEffect, useRef } from "react";
import "./RadarCanvas.less";
import {
    createIntensityModulator,
    defaultRadarConfig,
    beginRadarClip,
    endRadarClip,
    drawBackgroundGlow,
    drawCenterMarker,
    drawGrid,
    drawPhosphorFade,
    drawSweep,
    setupCanvas,
    type RadarDrawEnv, drawNoiseOverlay, drawLives, drawShipBlipAfterglow,
} from "./helpers";
import type {RadarProps} from "./models";


export function RadarCanvas({shipRef, lives, sweepAngleRef}: RadarProps) {
    const ref = useRef<HTMLCanvasElement | null>(null);
    const livesRef = useRef(lives);

    const blipRef = useRef({
        intensity: 0,
        lastNow: 0,
        isTouched: false,
        shipId: null,
    });

    useEffect(() => {
        livesRef.current = lives;
    }, [lives]);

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


            beginRadarClip(env);
            drawPhosphorFade(env, cfg.fadeAlpha);
            drawBackgroundGlow(env);
            drawGrid(env, cfg.rings, cfg.tickCount);
            drawSweep(env, angle, intensity.update(now, dt), cfg.sweepSpreadRad);
            drawCenterMarker(env);

            if (shipRef?.current) {
                drawShipBlipAfterglow(env, shipRef.current, angle, cfg.sweepSpreadRad, now, blipRef.current);
            }

            drawLives(env, livesRef.current);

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