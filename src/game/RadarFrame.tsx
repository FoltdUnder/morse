import "./RadarFrame.less";
import { RadarCanvas } from "./RadarCanvas";

export function RadarFrame() {
    return (
        <div className="radar-frame">
            <div className="radar-inner">
                <div className="glass-rim">
                    <div className="radar-surface">
                        <RadarCanvas />
                        <div className="radar-reflection" />
                    </div>
                </div>
            </div>
        </div>
    );
}