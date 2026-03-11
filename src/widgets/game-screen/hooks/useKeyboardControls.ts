import { useEffect } from "react";
import type { GameStatus } from "../lib";

interface UseKeyboardControlsProps {
    gameStatus: GameStatus;
    isPlaying: boolean;
    onStartGame: () => void;
    onPressStart: (now: number) => void;
    onPressEnd: (now: number) => void;
}

export function useKeyboardControls({
    gameStatus,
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

            if (gameStatus !== "playing") {
                onStartGame();
                return;
            }

            onPressStart(performance.now());
        };

        const onKeyUp = (e: KeyboardEvent) => {
            if (e.code !== "Space") return;
            e.preventDefault();

            if (gameStatus !== "playing") return;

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
    }, [gameStatus, isPlaying, onStartGame, onPressStart, onPressEnd]);
}
