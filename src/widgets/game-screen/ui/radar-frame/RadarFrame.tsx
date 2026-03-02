import "./RadarFrame.less";
import {RadarCanvas} from "../radar-canvas/RadarCanvas.tsx";
import type {RadarProps} from "../radar-canvas/types.ts";
import {defaultRadarConfig} from "../../lib";

export function RadarFrame(props: RadarProps) {
    const letters = defaultRadarConfig.sectorLetters;

    return (
        <div className="radar-frame">
            <div className="radar-inner">
                <div className="glass-rim">
                    <div className="rim-layer">
                        <div className="radar-surface">
                            <RadarCanvas {...props} />
                            <div className="radar-reflection" />
                        </div>

                        <div className="radar-labels" aria-hidden>
                            {letters.split("").map((ch, i) => {
                                const a = ((i + 0.5) / letters.length) * Math.PI * 2 - Math.PI / 2;
                                const radius = 52; // percent from center (tune: 50..56)
                                const x = 50 + Math.cos(a) * radius;
                                const y = 50 + Math.sin(a) * radius;

                                return (
                                    <span
                                        key={ch}
                                        className="radar-label"
                                        style={{ left: `${x}%`, top: `${y}%` }}
                                    >
                                        {ch}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}