export type ControlPanelProps = {
    isKeyDown: boolean;
    lives: number;
    progress: number;
    score: number;
    target: React.RefObject<string | null>;
    gameState: "start" | "playing" | "gameover";
    onPointerDown:  (now: number) => void;
    onPointerUp: (now: number) => void;
};