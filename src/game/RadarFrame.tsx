import "./RadarFrame.less";
import { RadarCanvas } from "./RadarCanvas";
import type {RadarProps} from "./models";

export function RadarFrame({shipRef, sweepAngleRef}: RadarProps) {
    return (
        <div className="radar-frame">
            <div className="radar-inner">
                <div className="glass-rim">
                    <div className="radar-surface">
                        <RadarCanvas
                            shipRef={shipRef}
                            sweepAngleRef={sweepAngleRef}
                        />
                        <div className="radar-reflection" />
                    </div>
                </div>
            </div>
        </div>
    );
}