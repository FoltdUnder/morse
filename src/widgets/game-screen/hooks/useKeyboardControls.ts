import { useEffect } from "react";
import type { GameState } from "./useGameState";

interface UseKeyboardControlsProps {
    gameState: GameState;
    isPlaying: boolean;
    onStartGame: () => void;
    onPressStart: (now: number) => void;
    onPressEnd: (now: number) => void;
}

export function useKeyboardControls({
    gameState,
    isPlaying,
    onStartGame,
    onPressStart,
    onPressEnd,
}: UseKeyboardControlsProps) {
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            e.preventDefault();
            if (e.repeat) return;

            if (gameState !== "playing") {
                onStartGame();
                return;
            }

            onPressStart(performance.now());
        };

        const onKeyUp = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            e.preventDefault();

            if (gameState !== "playing") return;

            onPressEnd(performance.now());
        };

        const blur = () => {
            if (isPlaying) {
                onPressEnd(performance.now());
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
    }, [gameState, isPlaying, onStartGame, onPressStart, onPressEnd]);
}
