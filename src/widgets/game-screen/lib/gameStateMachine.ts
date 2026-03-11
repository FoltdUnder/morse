import { START_LIVES } from "@/features/game";

export type GameStatus = "start" | "playing" | "gameover";

export interface GameState {
    status: GameStatus;
    lives: number;
    progress: number;
}

export type GameAction =
    | { type: "START_GAME" }
    | { type: "END_GAME" }
    | { type: "INCREMENT_PROGRESS" }
    | { type: "DECREMENT_LIFE" }
    | { type: "RESET" };

export const initialGameState: GameState = {
    status: "start",
    lives: START_LIVES,
    progress: 0,
};

export function gameStateReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case "START_GAME":
            return {
                status: "playing",
                lives: START_LIVES,
                progress: 0,
            };

        case "END_GAME":
            return {
                ...state,
                status: "gameover",
            };

        case "INCREMENT_PROGRESS":
            return {
                ...state,
                progress: state.progress + 1,
            };

        case "DECREMENT_LIFE": {
            const nextLives = Math.max(0, state.lives - 1);
            if (nextLives === 0 && state.status === "playing") {
                return {
                    ...state,
                    lives: nextLives,
                    status: "gameover",
                };
            }
            return {
                ...state,
                lives: nextLives,
            };
        }

        case "RESET":
            return initialGameState;

        default:
            return state;
    }
}
