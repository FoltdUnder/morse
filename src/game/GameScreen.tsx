import "./GameScreen.less";
import { RadarFrame } from "./RadarFrame";
import { ControlPanel } from "./ControlPanel";
import type {Ship} from "./models";
import {useEffect, useRef, useState} from "react";
import {HIT_RADIUS, START_LIVES} from "./constants";
import {spawnShip} from "./helpers";

export function GameScreen() {
    const shipRef = useRef<Ship>(spawnShip());
    const sweepAngleRef = useRef(0);
    const [lives, setLives] = useState(START_LIVES);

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
                    <RadarFrame shipRef={shipRef} lives={lives} sweepAngleRef={sweepAngleRef} />
                </div>
                <div className="right-void" />
            </div>
            <div className="panel-area">
                <ControlPanel />
            </div>
        </div>
    );
}