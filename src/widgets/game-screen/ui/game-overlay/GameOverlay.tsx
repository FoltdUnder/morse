import type { GameOverlayProps } from "./types";
import "./GameOverlay.less";

export function GameOverlay({ gameState, progress, onStart }: GameOverlayProps) {
    return (
        <div className="overlay" onMouseDown={onStart}>
            <div className="overlay-card">
                {gameState === "start" ? (
                    <>
                        <div className="title">MORSE RADAR</div>
                        <div className="hint">Press Space or Click to Start</div>
                        <div className="subhint">Hold = dash · Tap = dot</div>
                    </>
                ) : (
                    <>
                        <div className="title">Signal Lost</div>
                        <div className="hint">Progress: {progress}</div>
                        <div className="subhint">Press Space or Click to Retry</div>
                    </>
                )}
            </div>
        </div>
    );
}
