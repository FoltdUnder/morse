import type { GameStatus } from "../../lib";

export interface GameOverlayProps {
    gameState: GameStatus;
    progress: number;
    onStart: () => void;
}
