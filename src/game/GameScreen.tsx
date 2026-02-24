import "./GameScreen.less";
import { RadarFrame } from "./RadarFrame";
import { ControlPanel } from "./ControlPanel";

export function GameScreen() {
    return (
        <div className="screen">
            <div className="vignette" />
            <div className="radar-area">
                <div className="radar-wrap">
                    <RadarFrame />
                </div>
                <div className="right-void" />
            </div>
            <div className="panel-area">
                <ControlPanel />
            </div>
        </div>
    );
}