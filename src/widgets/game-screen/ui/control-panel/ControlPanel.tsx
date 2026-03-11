import "./ControlPanel.less";
import type {ControlPanelProps} from "./types";
import {Lamp} from "../lamp/Lamp";
import {TelegraphKey} from "../telegraph-key/TelegraphKey";
import {Readout} from "../readout/Readout";

export function ControlPanel({isKeyDown,onPointerDown, onPointerUp, lives, target, progress, gameState, score}: ControlPanelProps) {
    const livesString = "●".repeat(lives);
    const targetValue = target.current ? target.current : "SCAN";
    const progressValue = String(progress).padStart(2, "0");
    const scoreValue = String(score).padStart(4, "0");

    return (
        <div className="panel">
            <div className="panel-left">
                <Lamp state={isKeyDown ? "tx" : gameState === "playing" ? "idle" : "error"} />
                <TelegraphKey
                    isKeyDown={isKeyDown}
                    onPointerDown={onPointerDown}
                    onPointerUp={onPointerUp}
                />
            </div>

            <div className="panel-center">
                <Readout label="TARGET" value={targetValue} dimValue={!target || gameState !== "playing"} />
                <Readout label="PROGRESS" value={progressValue} dimValue={gameState !== "playing"} />
            </div>

            <div className="panel-right">
                <Readout label="SCORE" value={scoreValue} />
                <Readout label="LIVES" value={livesString || "—"} dimValue={lives <= 0} />
            </div>
        </div>
    );
}