import { useEffect, useState } from "react";
import { START_LIVES } from "@/features/game";
import { startAmbience, stopAmbience } from "@/shared";

export type GameState = "start" | "playing" | "gameover";

export function useGameState() {
    const [gameState, setGameState] = useState<GameState>("start");
    const [lives, setLives] = useState(START_LIVES);
    const [progress, setProgress] = useState(0);

    const isPlaying = gameState === "playing";

    // Stop ambience when component unmounts
    useEffect(() => {
        return () => {
            stopAmbience();
        };
    }, []);

    const resetGame = () => {
        setLives(START_LIVES);
        setProgress(0);
    };

    const startGame = () => {
        resetGame();
        setGameState("playing");
        startAmbience();
    };

    const endGame = () => {
        setGameState("gameover");
        stopAmbience();
    };

    const incrementProgress = () => {
        setProgress((p) => p + 1);
    };

    const decrementLife = () => {
        setLives((prev) => {
            const next = Math.max(0, prev - 1);
            if (gameState === "playing" && next <= 0) {
                endGame();
            }
            return next;
        });
    };

    return {
        gameState,
        lives,
        progress,
        isPlaying,
        startGame,
        endGame,
        resetGame,
        incrementProgress,
        decrementLife,
    };
}
