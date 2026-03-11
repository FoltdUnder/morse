import { ControlPanel } from "../control-panel/ControlPanel";
import { RadarFrame } from "../radar-frame/RadarFrame";
import type { GameAreaProps } from "./types";
import "./GameArea.less";

export function GameArea({
    ship,
    morseInput,
    gameState,
    feedback,
    sweepAngleRef,
    onPointerDown,
    onPointerUp,
}: GameAreaProps) {
    return (
        <div className="game-area">
            <div className="radar-area">
                <div className="radar-wrap">
                    <RadarFrame
                        shipRef={ship.shipRef}
                        sweepAngleRef={sweepAngleRef}
                        lockedRef={ship.lockedRef}
                        targetRef={ship.targetRef}
                        greenPulseRef={feedback.greenPulseRef}
                        redFlickerRef={feedback.redFlickerRef}
                    />
                </div>

                <div className="right-void">
                    morseBuffer {morseInput.morseBuffer}
                    <br />
                    commited {morseInput.committedUi.join(", ")}
                    <br />
                    lives {gameState.lives}
                    <br />
                    progress {gameState.progress}
                </div>
            </div>

            <div className="panel-area">
                <ControlPanel
                    isKeyDown={morseInput.isKeyDown}
                    lives={gameState.lives}
                    progress={gameState.progress}
                    score={gameState.progress}
                    target={ship.targetRef}
                    gameState={gameState.gameStatus}
                    onPointerDown={onPointerDown}
                    onPointerUp={onPointerUp}
                />
            </div>
        </div>
    );
}
