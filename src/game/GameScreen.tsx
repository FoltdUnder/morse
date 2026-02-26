import "./GameScreen.less";
import { RadarFrame } from "./RadarFrame";
import { ControlPanel } from "./ControlPanel";
import type {Ship} from "./models";
import {useEffect, useRef, useState} from "react";
import {HIT_RADIUS, START_LIVES, DOT_THRESHOLD_MS, MAX_PRESS_MS} from "./constants";
import {clamp, spawnShip} from "./helpers";

export function GameScreen() {
    const [lives, setLives] = useState(START_LIVES);

    const shipRef = useRef<Ship>(spawnShip());
    const sweepAngleRef = useRef(0);

    const [isKeyDown, setIsKeyDown] = useState(false);
    const [morseBuffer, setMorseBuffer] = useState<string>("");
    const pressStartRef = useRef<number | null>(null);

    const onPointerDown = () => startPress();
    const onPointerUp = () => endPress();

    const startPress = () => {
        // ignore repeats
        if (pressStartRef.current != null) return;
        pressStartRef.current = performance.now();
        setIsKeyDown(true);
    };
    const endPress = () => {
        if (pressStartRef.current == null) return;

        const duration = clamp(performance.now() - pressStartRef.current, 0, MAX_PRESS_MS);
        pressStartRef.current = null;
        setIsKeyDown(false);

        const symbol = duration <= DOT_THRESHOLD_MS ? "." : "-";
        setMorseBuffer((s) => s + symbol);
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            // prevent page scroll
            e.preventDefault();
            if (e.repeat) return;
            startPress();
        };

        const onKeyUp = (e: KeyboardEvent) => {
            console.log('keyUp', e.code);
            if (e.code !== "Space") return;
            e.preventDefault();
            endPress();
        };
        const blur = () => endPress();

        window.addEventListener("keydown", onKeyDown, { passive: false });
        window.addEventListener("keyup", onKeyUp, { passive: false });
        window.removeEventListener("blur", blur);

        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("keyup", onKeyUp);
            window.removeEventListener("blur", blur);
        };
    }, []);


    useEffect(() => {
        let last = performance.now();
        let raf = 0;

        const loop = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            const ship = shipRef.current;
            ship.radius -= ship.speed * dt;

            if (ship.radius <= HIT_RADIUS) {
                setLives(l => Math.max(0, l - 1));
                shipRef.current = spawnShip();
            }

            raf = requestAnimationFrame(loop);
        };

        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, []);

    return (
        <div className="screen">
            <div className="vignette" />
            <div className="radar-area">
                <div className="radar-wrap">
                    <RadarFrame shipRef={shipRef}
                                sweepAngleRef={sweepAngleRef}
                    />
                </div>
                <div className="right-void">
                    morseBuffer {morseBuffer}
                </div>
            </div>
            <div className="panel-area">
                <ControlPanel
                    isKeyDown={isKeyDown}
                    lives={lives}
                    onPointerDown={onPointerDown}
                    onPointerUp={onPointerUp}
                />
            </div>
        </div>
    );
}