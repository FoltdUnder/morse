import "./GameScreen.less";
import { RadarFrame } from "./RadarFrame";
import { ControlPanel } from "./ControlPanel";
import type {Ship} from "./models";
import {useEffect, useRef, useState} from "react";
import {HIT_RADIUS, START_LIVES, DOT_THRESHOLD_MS, MAX_PRESS_MS, LETTER_THRESHOLD_MS} from "./constants";
import {clamp, spawnShip} from "./helpers";

export function GameScreen() {
    const [lives, setLives] = useState(START_LIVES);

    const shipRef = useRef<Ship>(spawnShip());
    const sweepAngleRef = useRef(0);

    const [isKeyDown, setIsKeyDown] = useState(false);
    const pressStartRef = useRef<number | null>(null);


    const morseBufferRef = useRef<string>("");     // current uncommitted ".-.."
    const [morseBuffer, setMorseBuffer] = useState(""); // dev display (optional)

    const committedRef = useRef<string[]>([]);
    const [committedUi, setCommittedUi] = useState<string[]>([]); // dev panel list (optional)

    const commitTimerRef = useRef<number | null>(null);


    const startPress = (now: number) => {
        // ignore repeats
        if (pressStartRef.current != null) return;
        clearCommitTimer();

        pressStartRef.current = now;
        setIsKeyDown(true);
    };
    const endPress = (now: number) => {
        if (pressStartRef.current == null) return;

        const duration = clamp(now - pressStartRef.current, 0, MAX_PRESS_MS);
        pressStartRef.current = null;
        setIsKeyDown(false);

        const symbol = duration <= DOT_THRESHOLD_MS ? "." : "-";

        morseBufferRef.current += symbol;
        setMorseBuffer(morseBufferRef.current); // dev-only display

        // restart silence detection every time we finish an element
        scheduleCommitOnSilence();
    };

    const scheduleCommitOnSilence = () => {
        clearCommitTimer();

        commitTimerRef.current = window.setTimeout(() => {
            const seq = morseBufferRef.current;
            if (!seq) return;

            committedRef.current = [...committedRef.current, seq];
            setCommittedUi(committedRef.current); // dev panel
            console.log("[morse commit]", seq);

            morseBufferRef.current = "";
            setMorseBuffer("");
        }, LETTER_THRESHOLD_MS);
    }

    const clearCommitTimer = () => {
        if (commitTimerRef.current != null) {
            window.clearTimeout(commitTimerRef.current);
            commitTimerRef.current = null;
        }
    }

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;

            // prevent page scroll
            e.preventDefault();
            if (e.repeat) return;
            startPress(performance.now());
        };

        const onKeyUp = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;

            e.preventDefault();
            endPress(performance.now());
        };
        const blur = () => endPress(performance.now());

        window.addEventListener("keydown", onKeyDown, { passive: false });
        window.addEventListener("keyup", onKeyUp, { passive: false });
        window.addEventListener("blur", blur);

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

    // avoid a late commit after leaving the screen
    useEffect(() => () => clearCommitTimer(), []);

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
                    <br/>
                    commited {committedUi}
                    <br/>
                    lives {lives}
                </div>
            </div>
            <div className="panel-area">
                <ControlPanel
                    isKeyDown={isKeyDown}
                    lives={lives}
                    onPointerDown={startPress}
                    onPointerUp={endPress}
                />
            </div>
        </div>
    );
}