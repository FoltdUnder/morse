import "./GameScreen.less";
import { RadarFrame } from "./RadarFrame";
import { ControlPanel } from "./ControlPanel";
import type { LockedContact, Ship } from "./models";
import { useEffect, useRef, useState } from "react";
import {
    DOT_THRESHOLD_MS,
    LETTER_THRESHOLD_MS,
    MAX_PRESS_MS,
    START_LIVES,
} from "./constants";
import {
    clamp,
    decodeMorse,
    defaultRadarConfig,
    spawnShipCell
} from "./helpers";



export function GameScreen() {
    const [lives, setLives] = useState(START_LIVES);
    const [progress, setProgress] = useState(0);

    const cfg = defaultRadarConfig;

    const shipRef = useRef<Ship>(spawnShipCell(cfg.rings, cfg.tickCount));
    const sweepAngleRef = useRef(0);

    const [isKeyDown, setIsKeyDown] = useState(false);
    const pressStartRef = useRef<number | null>(null);

    const morseBufferRef = useRef<string>("");
    const [morseBuffer, setMorseBuffer] = useState("");

    const committedRef = useRef<string[]>([]);
    const [committedUi, setCommittedUi] = useState<string[]>([]);

    const commitTimerRef = useRef<number | null>(null);

    const lockedRef = useRef<LockedContact | null>(null);

    // validation
    const targetRef = useRef<string | null>(null);
    const enteredRef = useRef<string>("");

    // feedback timers (0..1)
    const greenPulseRef = useRef(0);
    const redFlickerRef = useRef(0);

    const triggerGreen = () => (greenPulseRef.current = 1);
    const triggerRed = () => (redFlickerRef.current = 1);

    const clearCommitTimer = () => {
        if (commitTimerRef.current != null) {
            window.clearTimeout(commitTimerRef.current);
            commitTimerRef.current = null;
        }
    };

    const clearInput = () => {
        morseBufferRef.current = "";
        setMorseBuffer("");
        clearCommitTimer();
        enteredRef.current = "";
    };

    function resetLock() {
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";
    }

    function commitChar(chRaw: string) {
        const target = targetRef.current;
        if (!target) {
            return;
        }

        const ch = chRaw.toUpperCase();
        const next = (enteredRef.current + ch).slice(0, target.length);

        // fast feedback
        if (!target.startsWith(next)) {
            clearInput();
            triggerRed();

            applyFailPenalty();

            return;
        }
        enteredRef.current = next;
        triggerGreen();

        if (next === target) {
            setProgress((p) => p + 1);

            clearInput();
            resetLock();

            // new ship in a new cell
            shipRef.current = spawnShipCell(cfg.rings, cfg.tickCount);
            triggerGreen();
        }
    }

    const startPress = (now: number) => {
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
        setMorseBuffer(morseBufferRef.current);

        scheduleCommitOnSilence();
    };

    const scheduleCommitOnSilence = () => {
        clearCommitTimer();

        commitTimerRef.current = window.setTimeout(() => {
            const seq = morseBufferRef.current;
            if (!seq) return;

            committedRef.current = [...committedRef.current, seq];
            setCommittedUi(committedRef.current);

            morseBufferRef.current = "";
            setMorseBuffer("");

            const ch = decodeMorse(seq);
            if (!ch) {
                clearInput();
                triggerRed();

                // treat invalid sequence like a miss -> move ship + clear lock
                applyFailPenalty();
                resetLock();
                return;
            }

            commitChar(ch);
        }, LETTER_THRESHOLD_MS);
    };

    const applyFailPenalty = () => {
        const ship = shipRef.current;

        if (ship.ring > 1) {
            ship.ring -= 1; // move closer to center
        } else {
            // already at center ring -> lose life and reset
            setLives(l => Math.max(0, l - 1));
            shipRef.current = spawnShipCell(cfg.rings, cfg.tickCount);
        }

        // require reacquire on next sweep
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";

        clearInput();
        triggerRed();
    }

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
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

    // avoid late commit on unmount
    useEffect(() => () => clearCommitTimer(), []);

    return (
        <div className="screen">
            <div className="vignette" />
            <div className="radar-area">
                <div className="radar-wrap">
                    <RadarFrame
                        shipRef={shipRef}
                        sweepAngleRef={sweepAngleRef}
                        lockedRef={lockedRef}
                        targetRef={targetRef}
                        greenPulseRef={greenPulseRef}
                        redFlickerRef={redFlickerRef}
                    />
                </div>

                <div className="right-void">
                    morseBuffer {morseBuffer}
                    <br />
                    commited {committedUi.join(", ")}
                    <br />
                    lives {lives}
                    <br />
                    progress {progress}
                </div>
            </div>

            <div className="panel-area">
                <ControlPanel isKeyDown={isKeyDown} lives={lives} onPointerDown={startPress} onPointerUp={endPress} />
            </div>
        </div>
    );
}