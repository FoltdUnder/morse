import { useEffect, useRef, useState } from "react";
import "./GameScreen.less";
import {ControlPanel} from "./control-panel/ControlPanel";
import {RadarFrame} from "./radar-frame/RadarFrame";
import {
    clamp, decodeMorse,
    DOT_THRESHOLD_MS, LETTER_THRESHOLD_MS,
    MAX_PRESS_MS,
    spawnShipCell,
    START_LIVES
} from "@/features/game";
import type {LockedContact, Ship} from "@/entities/ship";
import {defaultRadarConfig} from "../lib";
import {playWrongInputSound, startAmbience, startTone, stopAmbience, stopTone, playCorrectInputSound} from "@/shared";


type GameState = "start" | "playing" | "gameover";


export function GameScreen() {

    const [gameState, setGameState] = useState<GameState>("start");
    const isPlaying = gameState === "playing";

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

    const resetLock = () => {
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";
    }

    const commitChar = (chRaw: string) => {
        const target = targetRef.current;
        console.log('commitChar', chRaw, target)
        if (!target) {
            return;
        }

        const ch = chRaw.toUpperCase();
        const next = (enteredRef.current + ch).slice(0, target.length);
        console.log('next', next)

        // fast feedback
        if (!target.startsWith(next)) {
            clearInput();
            triggerRed();

            applyFailPenalty();

            return;
        }
        enteredRef.current = next;
        triggerGreen();
        playCorrectInputSound();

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
        if (pressStartRef.current != null || !isPlaying) return;
        clearCommitTimer();
        pressStartRef.current = now;
        setIsKeyDown(true);
        startTone();
    };

    const endPress = (now: number) => {
        if (pressStartRef.current == null || !isPlaying) return;

        const duration = clamp(now - pressStartRef.current, 0, MAX_PRESS_MS);
        pressStartRef.current = null;
        setIsKeyDown(false);
        stopTone();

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
        playWrongInputSound();

        if (ship.ring > 1) {
            ship.ring -= 1; // move closer to center
        } else {
            // already at center ring -> lose life and reset
            setLives(prev => {
                const next = Math.max(0, prev - 1);

                if (gameState === "playing" && next <= 0) {
                    endGame();
                }

                return next;
            });
            shipRef.current = spawnShipCell(cfg.rings, cfg.tickCount);
        }

        // require reacquire on next sweep
        lockedRef.current = null;
        targetRef.current = null;
        enteredRef.current = "";

        clearInput();
        triggerRed();
    }

    const resetGame = () => {
        setLives(START_LIVES);
        setProgress(0);

        shipRef.current = spawnShipCell(cfg.rings, cfg.tickCount);
        sweepAngleRef.current = 0;

        setIsKeyDown(false);
        pressStartRef.current = null;

        morseBufferRef.current = "";
        setMorseBuffer("");
        committedRef.current = [];
        setCommittedUi([]);
        clearCommitTimer();

        resetLock();

        greenPulseRef.current = 0;
        redFlickerRef.current = 0;
    };

    const startGame = () => {
        resetGame();
        setGameState("playing");
        startAmbience();
    };

    const endGame = () => {
        setGameState("gameover");
        // make sure lamp turns off
        pressStartRef.current = null;
        setIsKeyDown(false);
        stopAmbience();
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            e.preventDefault();
            if (e.repeat) return;

            if (gameState !== "playing") {
                startGame();
                return;
            }

            startPress(performance.now());
        };

        const onKeyUp = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            e.preventDefault();

            if (gameState !== "playing") return;

            endPress(performance.now());
        };

        const blur = () => {
            if (gameState === "playing") {
                endPress(performance.now());
            }
        };

        window.addEventListener("keydown", onKeyDown, { passive: false });
        window.addEventListener("keyup", onKeyUp, { passive: false });
        window.addEventListener("blur", blur);

        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("keyup", onKeyUp);
            window.removeEventListener("blur", blur);
        };
    }, [gameState]);

    // avoid late commit on unmount
    useEffect(() => () => clearCommitTimer(), []);

    return (
        <div className="screen">
            <div className="vignette" />
            {gameState === "playing" && (
                <div className="game-area">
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
                        <ControlPanel
                            isKeyDown={isKeyDown}
                            lives={lives}
                            progress={progress}
                            score={progress} // temporary until you add real score in step 2
                            target={targetRef}
                            gameState={gameState}
                            onPointerDown={(now) => {
                                if (gameState !== "playing") startGame();
                                else startPress(now);
                            }}
                            onPointerUp={(now) => {
                                if (gameState === "playing") endPress(now);
                            }}
                        />
                    </div>
                </div>
            )}


            {gameState !== "playing" && (
                <div className="overlay" onMouseDown={startGame}>
                    <div className="overlay-card">
                        {gameState === "start" ? (
                            <>
                                <div className="title">MORSE RADAR</div>
                                <div className="hint">Press Space or Click to Start</div>
                                <div className="subhint">Hold = dash · Tap = dot</div>
                            </>
                        ) : (
                            <>
                                <div className="title">Signal Lost</div>
                                <div className="hint">Progress: {progress}</div>
                                <div className="subhint">Press Space or Click to Retry</div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}