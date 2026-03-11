import { useEffect, useReducer, useRef } from "react";
import { startAmbience, stopAmbience } from "@/shared";
import { gameStateReducer, initialGameState } from "../lib/gameStateMachine";
import type { GameStatus } from "../lib/gameStateMachine";

export function useGameState() {
    const [state, dispatch] = useReducer(gameStateReducer, initialGameState);
    const prevStatusRef = useRef<GameStatus>(state.status);

    const isPlaying = state.status === "playing";

    useEffect(() => {
        const prevStatus = prevStatusRef.current;
        const currentStatus = state.status;

        if (prevStatus !== currentStatus) {
            if (currentStatus === "playing") {
                startAmbience();
            } else if (prevStatus === "playing") {
                stopAmbience();
            }
        }

        prevStatusRef.current = currentStatus;
    }, [state.status]);

    useEffect(() => {
        return () => {
            stopAmbience();
        };
    }, []);

    return {
        gameStatus: state.status,
        lives: state.lives,
        progress: state.progress,
        isPlaying,
        dispatch,
    };
}
