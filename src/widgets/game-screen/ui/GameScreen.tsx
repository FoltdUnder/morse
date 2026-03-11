import { useRef } from "react";
import "./GameScreen.less";
import {ControlPanel} from "./control-panel/ControlPanel";
import {RadarFrame} from "./radar-frame/RadarFrame";
import {defaultRadarConfig} from "../lib";
import {
    useFeedbackEffects,
    useGameState,
    useKeyboardControls,
    useMorseInput,
    useShipTracking,
} from "../hooks";


export function GameScreen() {
    const cfg = defaultRadarConfig;
    const sweepAngleRef = useRef(0);

    const gameState = useGameState();
    const feedback = useFeedbackEffects();

    const ship = useShipTracking({
        config: cfg,
        onProgress: gameState.incrementProgress,
        onLifeLost: gameState.decrementLife,
        onCorrect: feedback.triggerGreen,
        onWrong: feedback.triggerRed,
        onClearInput: () => morseInput.clearInput(),
    });

    const morseInput = useMorseInput({
        isPlaying: gameState.isPlaying,
        onCharacterCommitted: (char, isValid) => {
            if (!isValid) {
                ship.applyFailPenalty();
                ship.resetLock();
                return;
            }
            ship.commitChar(char);
        },
    });

    const handleGameStart = () => {
        gameState.startGame();
        ship.reset();
        morseInput.reset();
        feedback.reset();
        sweepAngleRef.current = 0;
    };

    useKeyboardControls({
        gameState: gameState.gameState,
        isPlaying: gameState.isPlaying,
        onStartGame: handleGameStart,
        onPressStart: morseInput.startPress,
        onPressEnd: morseInput.endPress,
    });

    return (
        <div className="screen">
            <div className="vignette" />
            {gameState.isPlaying && (
                <div className="game-area">
                    <div className="radar-area">
                        <div className="radar-wrap">
                            <RadarFrame
                                shipRef={ship.shipRef}
                                sweepAngleRef={sweepAngleRef}
                                lockedRef={ship.lockedRef}
                                targetRef={ship.targetRef}
                                greenPulseRef={feedback.greenPulseRef}
                                redFlickerRef={feedback.redFlickerRef}
                            />
                        </div>

                        <div className="right-void">
                            morseBuffer {morseInput.morseBuffer}
                            <br />
                            commited {morseInput.committedUi.join(", ")}
                            <br />
                            lives {gameState.lives}
                            <br />
                            progress {gameState.progress}
                        </div>
                    </div>

                    <div className="panel-area">
                        <ControlPanel
                            isKeyDown={morseInput.isKeyDown}
                            lives={gameState.lives}
                            progress={gameState.progress}
                            score={gameState.progress}
                            target={ship.targetRef}
                            gameState={gameState.gameState}
                            onPointerDown={(now) => {
                                if (!gameState.isPlaying) {
                                    handleGameStart();
                                } else {
                                    morseInput.startPress(now);
                                }
                            }}
                            onPointerUp={(now) => {
                                if (gameState.isPlaying) morseInput.endPress(now);
                            }}
                        />
                    </div>
                </div>
            )}


            {!gameState.isPlaying && (
                <div className="overlay" onMouseDown={handleGameStart}>
                    <div className="overlay-card">
                        {gameState.gameState === "start" ? (
                            <>
                                <div className="title">MORSE RADAR</div>
                                <div className="hint">Press Space or Click to Start</div>
                                <div className="subhint">Hold = dash · Tap = dot</div>
                            </>
                        ) : (
                            <>
                                <div className="title">Signal Lost</div>
                                <div className="hint">Progress: {gameState.progress}</div>
                                <div className="subhint">Press Space or Click to Retry</div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
