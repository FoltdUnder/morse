import { useRef } from "react";
import "./GameScreen.less";
import { defaultRadarConfig } from "../lib";
import {
    useFeedbackEffects,
    useGameState,
    useKeyboardControls,
    useMorseInput,
    useShipTracking,
} from "../hooks";
import { GameArea } from "./game-area/GameArea";
import { GameOverlay } from "./game-overlay/GameOverlay";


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
                <GameArea
                    ship={ship}
                    morseInput={morseInput}
                    gameState={gameState}
                    feedback={feedback}
                    sweepAngleRef={sweepAngleRef}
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
            )}

            {!gameState.isPlaying && (
                <GameOverlay
                    gameState={gameState.gameState}
                    progress={gameState.progress}
                    onStart={handleGameStart}
                />
            )}
        </div>
    );
}
