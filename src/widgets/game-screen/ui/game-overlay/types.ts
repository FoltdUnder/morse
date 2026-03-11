import type { GameState } from "../../hooks";

export interface GameOverlayProps {
    gameState: GameState;
    progress: number;
    onStart: () => void;
}
